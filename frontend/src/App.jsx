import { useState, useEffect } from 'react'
import { Search, ShoppingCart, Star, Truck, ArrowUpDown, Filter, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx'
import { Checkbox } from '@/components/ui/checkbox.jsx'
import './App.css'

function App() {
  const [searchTerm, setSearchTerm] = useState('')
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [sortBy, setSortBy] = useState('name')
  const [sortOrder, setSortOrder] = useState('asc')
  const [showFreeShippingOnly, setShowFreeShippingOnly] = useState(false)
  const [minRating, setMinRating] = useState(0)

  // Dados mockados para demonstração
  const mockProducts = [
    {
      name: "Notebook Dell Inspiron 15 3000 Intel Core i5 8GB 256GB SSD",
      current_price: 2499.99,
      previous_price: 2899.99,
      link: "https://amazon.com.br/produto1",
      rating: 4.3,
      review_count: 1247,
      free_shipping: true
    },
    {
      name: "Notebook Lenovo IdeaPad 3 AMD Ryzen 5 8GB 512GB SSD",
      current_price: 2199.99,
      previous_price: null,
      link: "https://amazon.com.br/produto2",
      rating: 4.5,
      review_count: 892,
      free_shipping: true
    },
    {
      name: "Notebook Acer Aspire 5 Intel Core i7 16GB 1TB SSD",
      current_price: 3299.99,
      previous_price: 3599.99,
      link: "https://amazon.com.br/produto3",
      rating: 4.1,
      review_count: 634,
      free_shipping: false
    },
    {
      name: "Notebook ASUS VivoBook 15 Intel Core i3 4GB 128GB SSD",
      current_price: 1799.99,
      previous_price: 1999.99,
      link: "https://amazon.com.br/produto4",
      rating: 3.8,
      review_count: 423,
      free_shipping: true
    },
    {
      name: "MacBook Air M2 256GB 8GB RAM",
      current_price: 8999.99,
      previous_price: 9499.99,
      link: "https://amazon.com.br/produto5",
      rating: 4.8,
      review_count: 2156,
      free_shipping: true
    }
  ]

  const searchProducts = async () => {
    if (!searchTerm.trim()) return

    setLoading(true)
    try {
      const response = await fetch(`http://localhost:5000/api/scraper/search?q=${encodeURIComponent(searchTerm)}&pages=1`)
      const data = await response.json()
      
      if (data.success && data.products.length > 0) {
        setProducts(data.products)
      } else {
        // Se não encontrou produtos reais, usa dados mockados para demonstração
        console.log('Usando dados mockados para demonstração')
        setProducts(mockProducts)
      }
    } catch (error) {
      console.error('Erro ao buscar produtos:', error)
      // Em caso de erro, usa dados mockados
      setProducts(mockProducts)
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      searchProducts()
    }
  }

  const formatPrice = (price) => {
    if (!price) return 'N/A'
    return `R$ ${price.toFixed(2).replace('.', ',')}`
  }

  const calculateDiscount = (current, previous) => {
    if (!previous || !current) return null
    const discount = ((previous - current) / previous) * 100
    return Math.round(discount)
  }

  const renderStars = (rating) => {
    if (!rating) return <span className="text-gray-400">Sem avaliação</span>
    
    const stars = []
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 !== 0

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />)
    }

    if (hasHalfStar) {
      stars.push(<Star key="half" className="w-4 h-4 fill-yellow-400/50 text-yellow-400" />)
    }

    const emptyStars = 5 - Math.ceil(rating)
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<Star key={`empty-${i}`} className="w-4 h-4 text-gray-300" />)
    }

    return (
      <div className="flex items-center gap-1">
        <div className="flex">{stars}</div>
        <span className="text-sm text-gray-600 ml-1">({rating})</span>
      </div>
    )
  }

  const filteredAndSortedProducts = products
    .filter(product => {
      if (showFreeShippingOnly && !product.free_shipping) return false
      if (minRating > 0 && (!product.rating || product.rating < minRating)) return false
      return true
    })
    .sort((a, b) => {
      let aValue, bValue
      
      switch (sortBy) {
        case 'price':
          aValue = a.current_price || 0
          bValue = b.current_price || 0
          break
        case 'rating':
          aValue = a.rating || 0
          bValue = b.rating || 0
          break
        case 'reviews':
          aValue = a.review_count || 0
          bValue = b.review_count || 0
          break
        default:
          aValue = a.name || ''
          bValue = b.name || ''
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1
      } else {
        return aValue < bValue ? 1 : -1
      }
    })

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <ShoppingCart className="w-10 h-10 text-blue-600" />
            <h1 className="text-4xl font-bold text-gray-800">Amazon Scraper</h1>
          </div>
          <p className="text-gray-600 text-lg">Encontre as melhores ofertas da Amazon em um só lugar</p>
        </div>

        {/* Search Section */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex gap-4">
              <div className="flex-1">
                <Input
                  type="text"
                  placeholder="Digite o que você está procurando..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="text-lg h-12"
                />
              </div>
              <Button 
                onClick={searchProducts} 
                disabled={loading || !searchTerm.trim()}
                className="h-12 px-8"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Buscando...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4 mr-2" />
                    Buscar
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Filters and Sort */}
        {products.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="w-5 h-5" />
                Filtros e Ordenação
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Ordenar por:</label>
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="name">Nome</SelectItem>
                      <SelectItem value="price">Preço</SelectItem>
                      <SelectItem value="rating">Avaliação</SelectItem>
                      <SelectItem value="reviews">Nº de Avaliações</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Ordem:</label>
                  <Select value={sortOrder} onValueChange={setSortOrder}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="asc">Crescente</SelectItem>
                      <SelectItem value="desc">Decrescente</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Avaliação mínima:</label>
                  <Select value={minRating.toString()} onValueChange={(value) => setMinRating(Number(value))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">Qualquer</SelectItem>
                      <SelectItem value="3">3+ estrelas</SelectItem>
                      <SelectItem value="4">4+ estrelas</SelectItem>
                      <SelectItem value="4.5">4.5+ estrelas</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-end">
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="free-shipping" 
                      checked={showFreeShippingOnly}
                      onCheckedChange={setShowFreeShippingOnly}
                    />
                    <label htmlFor="free-shipping" className="text-sm font-medium">
                      Apenas frete grátis
                    </label>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results */}
        {filteredAndSortedProducts.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Resultados da Busca</span>
                <Badge variant="secondary">{filteredAndSortedProducts.length} produtos encontrados</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredAndSortedProducts.map((product, index) => (
                  <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                      {/* Product Name */}
                      <div className="lg:col-span-5">
                        <h3 className="font-semibold text-gray-800 mb-2 line-clamp-2">
                          {product.name}
                        </h3>
                        <div className="flex items-center gap-2">
                          {renderStars(product.rating)}
                          {product.review_count && (
                            <span className="text-sm text-gray-500">
                              ({product.review_count.toLocaleString()} avaliações)
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Price */}
                      <div className="lg:col-span-3">
                        <div className="flex flex-col">
                          <span className="text-2xl font-bold text-green-600">
                            {formatPrice(product.current_price)}
                          </span>
                          {product.previous_price && (
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-gray-500 line-through">
                                {formatPrice(product.previous_price)}
                              </span>
                              <Badge variant="destructive" className="text-xs">
                                -{calculateDiscount(product.current_price, product.previous_price)}%
                              </Badge>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Shipping */}
                      <div className="lg:col-span-2">
                        {product.free_shipping ? (
                          <div className="flex items-center gap-1 text-green-600">
                            <Truck className="w-4 h-4" />
                            <span className="text-sm font-medium">Frete GRÁTIS</span>
                          </div>
                        ) : (
                          <span className="text-sm text-gray-500">Frete pago</span>
                        )}
                      </div>

                      {/* Action */}
                      <div className="lg:col-span-2">
                        <Button 
                          asChild 
                          className="w-full"
                          variant="outline"
                        >
                          <a 
                            href={product.link} 
                            target="_blank" 
                            rel="noopener noreferrer"
                          >
                            Ver na Amazon
                          </a>
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Empty State */}
        {products.length === 0 && !loading && (
          <Card>
            <CardContent className="text-center py-12">
              <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">
                Nenhum produto encontrado
              </h3>
              <p className="text-gray-500">
                Digite um termo de busca e clique em "Buscar" para encontrar produtos na Amazon
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

export default App

