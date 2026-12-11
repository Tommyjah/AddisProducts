import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { TrendingUp, Star, Rocket, Users } from 'lucide-react'
import { ProductCard } from '../components/Product/ProductCard'
import { CategoryFilter } from '../components/Product/CategoryFilter'
import { fetchProducts, voteProduct } from '../lib/ProductClient'
import { useLanguage } from '../contexts/LanguageContext'
import { useAuth } from '../contexts/AuthContext'
import type { Product, VoteState } from '../types'
import { HomeSEO } from '../components/SEO/PageSEO'

export function Home() {
  const { t } = useLanguage()
  const { user } = useAuth()
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchProducts()
        setProducts(data)
      } catch (err) {
        console.error('Failed to load products:', err)
        setLoadError(err instanceof Error ? err.message : 'Failed to load products')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const featuredProducts = products.filter(p => p.isFeatured)
  const trendingProducts = [...products].sort((a, b) => (b.votes || 0) - (a.votes || 0)).slice(0, 6)

  const filteredProducts =
    selectedCategory === 'all'
      ? trendingProducts
      : trendingProducts.filter(p => p.category?.toLowerCase().includes(selectedCategory))

  const totalFunding = products.reduce((sum, p) => sum + (p.currentFunding || 0), 0)
  const totalVotes = products.reduce((sum, p) => sum + (p.votes || 0), 0)

  const handleVote = async (productId: string): Promise<VoteState> => {
    if (!user) return { voted: false, votesCount: 0 }
    const result = await voteProduct(productId, user.id)
    setProducts(prev => prev.map(p => p.id === productId ? { ...p, votes: result.votesCount } : p))
    return result
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
      </div>
    )
  }

  return (
    <>
      <HomeSEO />
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-cyan-500/20 to-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-purple-500/20 to-cyan-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center relative z-10">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                {t('home.hero.title')}
              </span>
            </h1>
            <p className="text-lg md:text-xl text-slate-300 mb-8 max-w-3xl mx-auto">
              {t('home.hero.subtitle')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/products"
                className="bg-gradient-to-r from-cyan-500 to-purple-500 text-white px-8 py-3 rounded-lg font-medium hover:from-cyan-600 hover:to-purple-600 transition-all transform hover:scale-105 shadow-lg shadow-cyan-500/25"
              >
                Explore Products
              </Link>
              <Link
                to="/submit"
                className="bg-slate-800 text-white border border-slate-600 px-8 py-3 rounded-lg font-medium hover:bg-slate-700 transition-all shadow-lg"
              >
                Submit Your Product
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-slate-800 border-y border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-gradient-to-br from-cyan-500/20 to-cyan-600/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-cyan-500/30">
                <Rocket className="w-8 h-8 text-cyan-400" />
              </div>
              <div className="text-3xl font-bold text-white mb-2">{products.length}+</div>
              <div className="text-slate-300">Products</div>
            </div>
            <div className="text-center">
              <div className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-purple-500/30">
                <Users className="w-8 h-8 text-purple-400" />
              </div>
              <div className="text-3xl font-bold text-white mb-2">150+</div>
              <div className="text-slate-300">Developers</div>
            </div>
            <div className="text-center">
              <div className="bg-gradient-to-br from-emerald-500/20 to-emerald-600/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-500/30">
                <TrendingUp className="w-8 h-8 text-emerald-400" />
              </div>
              <div className="text-3xl font-bold text-white mb-2">
                ${totalFunding.toLocaleString()}
              </div>
              <div className="text-slate-300">Funding Raised</div>
            </div>
            <div className="text-center">
              <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-yellow-500/30">
                <Star className="w-8 h-8 text-yellow-400" />
              </div>
              <div className="text-3xl font-bold text-white mb-2">{totalVotes}</div>
              <div className="text-slate-300">Total Votes</div>
            </div>
          </div>
        </div>
      </section>

      {loadError && (
        <div className="py-8 text-center">
          <div className="max-w-md mx-auto bg-slate-800 border border-red-500/30 rounded-lg p-6">
            <p className="text-red-300 mb-3">Unable to load products: {loadError}</p>
            <button
              onClick={() => { setLoadError(null); setLoading(true); fetchProducts().then(setProducts).catch(e => setLoadError(e instanceof Error ? e.message : 'Failed to load products')).finally(() => setLoading(false)) }}
              className="text-cyan-400 hover:text-cyan-300 font-medium"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      <section className="py-16 bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-white">{t('home.featured')}</h2>
            <Link to="/products" className="text-cyan-400 hover:text-cyan-300 font-medium transition-colors">
              View all →
            </Link>
          </div>
          {featuredProducts.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <p className="mb-4">No featured products yet.</p>
              <Link to="/submit" className="text-cyan-400 hover:text-cyan-300 font-medium">
                Submit one →
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProducts.map(product => (
                <ProductCard key={product.id} product={product} onVote={handleVote} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-16 bg-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-white">{t('home.trending')}</h2>
          </div>
          <div className="mb-8">
            <CategoryFilter
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
            />
          </div>
          {filteredProducts.length === 0 ? (
            <div className="text-center py-12 text-slate-400">No products in this category yet.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map(product => (
                <ProductCard key={product.id} product={product} onVote={handleVote} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-20 bg-gradient-to-r from-cyan-600 to-purple-600 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-600/90 to-purple-600/90"></div>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6 relative z-10">
            Ready to showcase your innovation?
          </h2>
          <p className="text-lg text-cyan-100 mb-8 relative z-10">
            Join the growing community of Ethiopian developers and startups making an impact.
          </p>
          <Link
            to="/submit"
            className="bg-white text-slate-900 px-8 py-3 rounded-lg font-medium hover:bg-slate-100 transition-all transform hover:scale-105 inline-block shadow-lg relative z-10"
          >
            Submit Your Product
          </Link>
        </div>
      </section>
    </div>
  </>
  )
}
