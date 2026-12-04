
import { useEffect, useState } from 'react'
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Package,
  RefreshCw,
} from 'lucide-react'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  updateDoc,
} from 'firebase/firestore'
import toast from 'react-hot-toast'

import { db } from '../../firebase/firebase.config'

const initialForm = {
  name: '',
  category: 'Ladies Bags',
  price: '',
  oldPrice: '',
  rating: '4.5',
  stock: '',
  image: '',
  description: '',
  color: '',
  material: '',
  isFeatured: false,
  isNew: false,
}

const categories = [
  'Ladies Bags',
  'Backpacks',
  'Office Bags',
  'Shoulder Bags',
  'Sling Bags',
  'Tote Bags',
  'Travel Bags',
  'Laptop Bags',
  'School Bags',
  'Wallets',
  'Crossbody Bags',
  'Money Bags',
]

function AdminProducts() {
  const [products, setProducts] = useState([])
  const [form, setForm] = useState(initialForm)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const fetchProducts = async () => {
    try {
      setLoading(true)

      const snapshot = await getDocs(collection(db, 'products'))

      const productList = snapshot.docs.map((item) => ({
        firestoreId: item.id,
        ...item.data(),
      }))

      setProducts(productList)
    } catch (error) {
      console.error('Products loading error:', error)
      toast.error('Could not load products. Check Firestore rules.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target

    setForm((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const openAddForm = () => {
    setEditingId(null)
    setForm(initialForm)
    setShowForm(true)
  }

  const openEditForm = (product) => {
    setEditingId(product.firestoreId)

    setForm({
      name: product.name || '',
      category: product.category || 'Ladies Bags',
      price: product.price ?? '',
      oldPrice: product.oldPrice ?? '',
      rating: product.rating ?? '4.5',
      stock: product.stock ?? '',
      image: product.image || '',
      description: product.description || '',
      color: product.color || '',
      material: product.material || '',
      isFeatured: Boolean(product.isFeatured),
      isNew: Boolean(product.isNew),
    })

    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (
      !form.name.trim() ||
      !form.price ||
      !form.stock ||
      !form.image.trim()
    ) {
      toast.error('Please fill in all required fields.')
      return
    }

    if (Number(form.price) <= 0 || Number(form.stock) < 0) {
      toast.error('Enter a valid price and stock quantity.')
      return
    }

    try {
      setSaving(true)

      const productData = {
        name: form.name.trim(),
        category: form.category,
        price: Number(form.price),
        oldPrice: Number(form.oldPrice || 0),
        rating: Number(form.rating || 4.5),
        stock: Number(form.stock),
        image: form.image.trim(),
        description: form.description.trim(),
        color: form.color.trim(),
        material: form.material.trim(),
        isFeatured: form.isFeatured,
        isNew: form.isNew,
      }

      if (editingId) {
        await updateDoc(
          doc(db, 'products', editingId),
          productData
        )

        toast.success('Product updated successfully!')
      } else {
        await addDoc(collection(db, 'products'), {
          ...productData,
          createdAt: new Date().toISOString(),
        })

        toast.success('Product added successfully!')
      }

      setForm(initialForm)
      setEditingId(null)
      setShowForm(false)

      await fetchProducts()
    } catch (error) {
      console.error('Product save error:', error)
      toast.error('Could not save product. Check Firestore rules.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (productId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this product?'
    )

    if (!confirmed) return

    try {
      await deleteDoc(doc(db, 'products', productId))

      setProducts((previous) =>
        previous.filter((product) => product.firestoreId !== productId)
      )

      toast.success('Product deleted successfully!')
    } catch (error) {
      console.error('Product delete error:', error)
      toast.error('Could not delete product.')
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F0E8] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm text-gray-500">
              Naher Bags / Admin / Products
            </p>

            <h1 className="text-3xl font-bold text-[#171717]">
              Manage Products
            </h1>

            <p className="mt-2 text-gray-600">
              Add, edit and manage your store products.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={fetchProducts}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-semibold"
            >
              <RefreshCw size={17} />
              Refresh
            </button>

            <button
              onClick={openAddForm}
              className="flex items-center gap-2 rounded-lg bg-[#171717] px-4 py-3 text-sm font-semibold text-white hover:bg-[#B89B72]"
            >
              <Plus size={18} />
              Add Product
            </button>
          </div>
        </div>

        {showForm && (
          <div className="mb-8 rounded-2xl bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>

              <button
                onClick={() => {
                  setShowForm(false)
                  setEditingId(null)
                  setForm(initialForm)
                }}
                className="rounded-lg p-2 hover:bg-gray-100"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Product Name *
                  </label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    placeholder="Elegant Ladies Handbag"
                    className="w-full rounded-lg border p-3 outline-none focus:border-[#B89B72]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Category *
                  </label>
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    className="w-full rounded-lg border p-3 outline-none focus:border-[#B89B72]"
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Selling Price (৳) *
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    min="1"
                    required
                    placeholder="1850"
                    className="w-full rounded-lg border p-3 outline-none focus:border-[#B89B72]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Old Price (৳)
                  </label>
                  <input
                    type="number"
                    name="oldPrice"
                    value={form.oldPrice}
                    onChange={handleChange}
                    min="0"
                    placeholder="2300"
                    className="w-full rounded-lg border p-3 outline-none focus:border-[#B89B72]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    name="stock"
                    value={form.stock}
                    onChange={handleChange}
                    min="0"
                    required
                    placeholder="15"
                    className="w-full rounded-lg border p-3 outline-none focus:border-[#B89B72]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Rating
                  </label>
                  <input
                    type="number"
                    name="rating"
                    value={form.rating}
                    onChange={handleChange}
                    min="0"
                    max="5"
                    step="0.1"
                    className="w-full rounded-lg border p-3 outline-none focus:border-[#B89B72]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Image URL *
                  </label>
                  <input
                    type="url"
                    name="image"
                    value={form.image}
                    onChange={handleChange}
                    required
                    placeholder="https://example.com/bag.jpg"
                    className="w-full rounded-lg border p-3 outline-none focus:border-[#B89B72]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Color
                  </label>
                  <input
                    name="color"
                    value={form.color}
                    onChange={handleChange}
                    placeholder="Black"
                    className="w-full rounded-lg border p-3 outline-none focus:border-[#B89B72]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Material
                  </label>
                  <input
                    name="material"
                    value={form.material}
                    onChange={handleChange}
                    placeholder="Premium Leather"
                    className="w-full rounded-lg border p-3 outline-none focus:border-[#B89B72]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Write product details..."
                    className="w-full rounded-lg border p-3 outline-none focus:border-[#B89B72]"
                  />
                </div>

                <div className="flex flex-wrap gap-6 sm:col-span-2">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      name="isFeatured"
                      checked={form.isFeatured}
                      onChange={handleChange}
                    />
                    Featured Product
                  </label>

                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      name="isNew"
                      checked={form.isNew}
                      onChange={handleChange}
                    />
                    New Arrival
                  </label>
                </div>
              </div>

              {form.image && (
                <div className="mt-5">
                  <p className="mb-2 text-sm font-semibold">
                    Image Preview
                  </p>
                  <img
                    src={form.image}
                    alt="Product preview"
                    className="h-36 w-36 rounded-xl border object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={saving}
                className="mt-7 rounded-lg bg-[#171717] px-7 py-3 font-semibold text-white hover:bg-[#B89B72] disabled:opacity-50"
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Product'
                    : 'Save Product'}
              </button>
            </form>
          </div>
        )}

        <div className="mb-5 flex items-center gap-3 rounded-xl bg-white p-5 shadow-sm">
          <Package className="text-[#B89B72]" size={25} />
          <div>
            <p className="text-sm text-gray-500">Total Products</p>
            <p className="text-2xl font-bold">{products.length}</p>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
          {loading ? (
            <p className="p-10 text-center text-gray-500">
              Loading products...
            </p>
          ) : products.length === 0 ? (
            <div className="p-12 text-center">
              <Package size={42} className="mx-auto text-gray-300" />
              <p className="mt-4 font-semibold text-gray-600">
                No products found
              </p>
              <p className="mt-1 text-sm text-gray-400">
                Add your first product to get started.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-gray-50 text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Product</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Price</th>
                    <th className="px-5 py-4">Stock</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {products.map((product) => (
                    <tr
                      key={product.firestoreId}
                      className="border-t"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-14 w-14 rounded-lg object-cover"
                          />
                          <span className="font-semibold">
                            {product.name}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        {product.category}
                      </td>

                      <td className="px-5 py-4 font-semibold">
                        ৳{Number(product.price || 0).toLocaleString('en-BD')}
                      </td>

                      <td className="px-5 py-4">
                        {product.stock ?? 0}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => openEditForm(product)}
                            className="rounded-lg bg-blue-50 p-2 text-blue-700 hover:bg-blue-100"
                            title="Edit product"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            onClick={() => handleDelete(product.firestoreId)}
                            className="rounded-lg bg-red-50 p-2 text-red-700 hover:bg-red-100"
                            title="Delete product"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}

export default AdminProducts
