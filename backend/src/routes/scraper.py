from flask import Blueprint, request, jsonify
import requests
from bs4 import BeautifulSoup
import time
import re
from urllib.parse import urlencode, quote_plus
import random
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.common.exceptions import TimeoutException, NoSuchElementException

scraper_bp = Blueprint('scraper', __name__)

class AmazonScraper:
    def __init__(self):
        self.session = requests.Session()
        self.headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
            'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8',
            'Accept-Encoding': 'gzip, deflate, br',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Connection': 'keep-alive',
            'Upgrade-Insecure-Requests': '1',
        }
        self.session.headers.update(self.headers)
    
    def get_driver(self):
        """Configura e retorna um driver do Chrome para Selenium"""
        chrome_options = Options()
        chrome_options.add_argument('--headless')
        chrome_options.add_argument('--no-sandbox')
        chrome_options.add_argument('--disable-dev-shm-usage')
        chrome_options.add_argument('--disable-gpu')
        chrome_options.add_argument('--window-size=1920,1080')
        chrome_options.add_argument('--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36')
        
        try:
            driver = webdriver.Chrome(options=chrome_options)
            return driver
        except Exception as e:
            print(f"Erro ao inicializar Chrome driver: {e}")
            return None
    
    def extract_price(self, price_text):
        """Extrai o valor numérico do preço"""
        if not price_text:
            return None
        
        # Remove caracteres não numéricos exceto vírgula e ponto
        price_clean = re.sub(r'[^\d,.]', '', price_text.replace('R$', '').strip())
        
        # Converte vírgula para ponto se necessário
        if ',' in price_clean and '.' in price_clean:
            # Formato: 1.234,56
            price_clean = price_clean.replace('.', '').replace(',', '.')
        elif ',' in price_clean:
            # Formato: 1234,56
            price_clean = price_clean.replace(',', '.')
        
        try:
            return float(price_clean)
        except ValueError:
            return None
    
    def extract_rating(self, rating_text):
        """Extrai a nota de avaliação"""
        if not rating_text:
            return None
        
        # Procura por padrões como "4,5 de 5 estrelas"
        match = re.search(r'(\d+[,.]?\d*)', rating_text.replace(',', '.'))
        if match:
            try:
                return float(match.group(1))
            except ValueError:
                return None
        return None
    
    def extract_review_count(self, review_text):
        """Extrai o número de avaliações"""
        if not review_text:
            return None
        
        # Remove pontos e vírgulas dos números
        numbers = re.findall(r'[\d.,]+', review_text)
        for num in numbers:
            try:
                # Remove pontos de milhares e converte
                clean_num = num.replace('.', '').replace(',', '')
                return int(clean_num)
            except ValueError:
                continue
        return None
    
    def scrape_with_requests(self, search_term, max_pages=1):
        """Tenta fazer scraping usando requests e BeautifulSoup"""
        products = []
        
        for page in range(1, max_pages + 1):
            try:
                # URL de busca da Amazon Brasil
                params = {
                    'k': search_term,
                    'page': page,
                    'ref': 'sr_pg_' + str(page)
                }
                
                url = f"https://www.amazon.com.br/s?{urlencode(params)}"
                
                # Adiciona delay aleatório
                time.sleep(random.uniform(1, 3))
                
                response = self.session.get(url, timeout=10)
                response.raise_for_status()
                
                soup = BeautifulSoup(response.content, 'html.parser')
                
                # Procura por produtos nos resultados
                product_containers = soup.find_all('div', {'data-component-type': 's-search-result'})
                
                if not product_containers:
                    print(f"Nenhum produto encontrado na página {page}")
                    continue
                
                for container in product_containers:
                    try:
                        product = self.extract_product_info(container)
                        if product:
                            products.append(product)
                    except Exception as e:
                        print(f"Erro ao extrair produto: {e}")
                        continue
                        
            except Exception as e:
                print(f"Erro na página {page}: {e}")
                continue
        
        return products
    
    def extract_product_info(self, container):
        """Extrai informações do produto de um container"""
        product = {}
        
        # Nome do produto
        title_elem = container.find('h2', class_='a-size-mini') or container.find('span', class_='a-size-medium')
        if title_elem:
            title_link = title_elem.find('a')
            if title_link:
                product['name'] = title_link.get_text(strip=True)
                product['link'] = 'https://www.amazon.com.br' + title_link.get('href', '')
        
        if not product.get('name'):
            return None
        
        # Preço atual
        price_elem = container.find('span', class_='a-price-whole') or container.find('span', class_='a-price')
        if price_elem:
            price_text = price_elem.get_text(strip=True)
            product['current_price'] = self.extract_price(price_text)
        
        # Preço anterior (riscado)
        old_price_elem = container.find('span', class_='a-price a-text-price')
        if old_price_elem:
            old_price_text = old_price_elem.get_text(strip=True)
            product['previous_price'] = self.extract_price(old_price_text)
        
        # Avaliação
        rating_elem = container.find('span', class_='a-icon-alt')
        if rating_elem:
            rating_text = rating_elem.get_text(strip=True)
            product['rating'] = self.extract_rating(rating_text)
        
        # Número de avaliações
        review_elem = container.find('a', class_='a-link-normal')
        if review_elem:
            review_text = review_elem.get_text(strip=True)
            product['review_count'] = self.extract_review_count(review_text)
        
        # Frete grátis
        shipping_elem = container.find('span', string=re.compile(r'Frete GRÁTIS|Entrega GRÁTIS', re.IGNORECASE))
        product['free_shipping'] = shipping_elem is not None
        
        return product
    
    def scrape_with_selenium(self, search_term, max_pages=1):
        """Faz scraping usando Selenium como fallback"""
        driver = self.get_driver()
        if not driver:
            return []
        
        products = []
        
        try:
            for page in range(1, max_pages + 1):
                # URL de busca
                url = f"https://www.amazon.com.br/s?k={quote_plus(search_term)}&page={page}"
                
                driver.get(url)
                time.sleep(random.uniform(2, 4))
                
                # Aguarda os produtos carregarem
                try:
                    WebDriverWait(driver, 10).until(
                        EC.presence_of_element_located((By.CSS_SELECTOR, '[data-component-type="s-search-result"]'))
                    )
                except TimeoutException:
                    print(f"Timeout aguardando produtos na página {page}")
                    continue
                
                # Encontra todos os produtos
                product_elements = driver.find_elements(By.CSS_SELECTOR, '[data-component-type="s-search-result"]')
                
                for element in product_elements:
                    try:
                        product = self.extract_product_info_selenium(element)
                        if product:
                            products.append(product)
                    except Exception as e:
                        print(f"Erro ao extrair produto com Selenium: {e}")
                        continue
                        
        finally:
            driver.quit()
        
        return products
    
    def extract_product_info_selenium(self, element):
        """Extrai informações do produto usando Selenium"""
        product = {}
        
        try:
            # Nome do produto
            title_elem = element.find_element(By.CSS_SELECTOR, 'h2 a span')
            product['name'] = title_elem.text.strip()
            
            # Link do produto
            link_elem = element.find_element(By.CSS_SELECTOR, 'h2 a')
            product['link'] = 'https://www.amazon.com.br' + link_elem.get_attribute('href')
            
        except NoSuchElementException:
            return None
        
        # Preço atual
        try:
            price_elem = element.find_element(By.CSS_SELECTOR, '.a-price-whole')
            price_text = price_elem.text
            product['current_price'] = self.extract_price(price_text)
        except NoSuchElementException:
            product['current_price'] = None
        
        # Preço anterior
        try:
            old_price_elem = element.find_element(By.CSS_SELECTOR, '.a-price.a-text-price .a-offscreen')
            old_price_text = old_price_elem.get_attribute('textContent')
            product['previous_price'] = self.extract_price(old_price_text)
        except NoSuchElementException:
            product['previous_price'] = None
        
        # Avaliação
        try:
            rating_elem = element.find_element(By.CSS_SELECTOR, '.a-icon-alt')
            rating_text = rating_elem.get_attribute('textContent')
            product['rating'] = self.extract_rating(rating_text)
        except NoSuchElementException:
            product['rating'] = None
        
        # Número de avaliações
        try:
            review_elem = element.find_element(By.CSS_SELECTOR, 'a[href*="customerReviews"]')
            review_text = review_elem.text
            product['review_count'] = self.extract_review_count(review_text)
        except NoSuchElementException:
            product['review_count'] = None
        
        # Frete grátis
        try:
            element.find_element(By.XPATH, ".//*[contains(text(), 'Frete GRÁTIS') or contains(text(), 'Entrega GRÁTIS')]")
            product['free_shipping'] = True
        except NoSuchElementException:
            product['free_shipping'] = False
        
        return product
    
    def search_products(self, search_term, max_pages=1, use_selenium=False):
        """Método principal para buscar produtos"""
        if use_selenium:
            return self.scrape_with_selenium(search_term, max_pages)
        else:
            products = self.scrape_with_requests(search_term, max_pages)
            # Se não encontrou produtos com requests, tenta com Selenium
            if not products:
                print("Tentando com Selenium...")
                products = self.scrape_with_selenium(search_term, max_pages)
            return products

# Instância global do scraper
scraper = AmazonScraper()

@scraper_bp.route('/search', methods=['GET'])
def search_products():
    """Endpoint para buscar produtos na Amazon"""
    try:
        search_term = request.args.get('q', '').strip()
        max_pages = int(request.args.get('pages', 1))
        use_selenium = request.args.get('selenium', 'false').lower() == 'true'
        
        if not search_term:
            return jsonify({'error': 'Termo de busca é obrigatório'}), 400
        
        if max_pages < 1 or max_pages > 5:
            max_pages = 1
        
        print(f"Buscando por: {search_term} (páginas: {max_pages}, selenium: {use_selenium})")
        
        products = scraper.search_products(search_term, max_pages, use_selenium)
        
        return jsonify({
            'success': True,
            'search_term': search_term,
            'total_products': len(products),
            'products': products
        })
        
    except Exception as e:
        print(f"Erro no endpoint de busca: {e}")
        return jsonify({'error': f'Erro interno: {str(e)}'}), 500

@scraper_bp.route('/health', methods=['GET'])
def health_check():
    """Endpoint para verificar se o serviço está funcionando"""
    return jsonify({'status': 'ok', 'message': 'Amazon Scraper API está funcionando'})

