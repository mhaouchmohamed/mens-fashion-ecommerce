import PageHeader from '../components/PageHeader'
import ProductListing from '../components/ProductListing'
import { productService } from '../services/productService'

function ProductsPage() {
  return (
    <div className="container-page py-8 sm:py-12">
      <PageHeader
        title="Tous les produits"
        description="Pantalons, jackets, sweatshirts et chaussures : toute la collection."
      />
      <ProductListing fetchProducts={productService.list} scopeKey="all" />
    </div>
  )
}

export default ProductsPage