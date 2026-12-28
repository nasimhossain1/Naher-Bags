
import { useEffect, useState } from 'react'
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Package,
  RefreshCw,
  ImagePlus,
  Upload,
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

const CLOUDINARY_CLOUD_NAME = 'fj09hyzy'
const CLOUDINARY_UPLOAD_PRESET = 'naher_bags_upload'

const initialForm = {
  name: '',
  category: 'Ladies Bags',
  price: '',
  oldPrice: '',
  rating: '4.5',
  stock: '',
  height: '',
  length: '',
  image: '',
  images: [],
  variantGroupId: '',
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

const formatMoney = (amount) =>
  `৳${Number(amount || 0).toLocaleString('en-BD')}`

function AdminProducts() {
  const [products, setProducts] = useState([])
  const [form, setForm] = useState(initialForm)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Cloudinary image upload states
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [galleryFiles, setGalleryFiles] = useState([])
  const [galleryPreviews, setGalleryPreviews] = useState([])

  // Clean up temporary preview URLs
  useEffect(() => {
    const urls = [imagePreview, ...galleryPreviews].filter(
      (url) => url.startsWith('blob:')
    )

    return () => urls.forEach((url) => URL.revokeObjectURL(url))
  }, [imagePreview, galleryPreviews])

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

  // Select and validate main product image
  const handleImageSelect = (e) => {
    const file = e.target.files?.[0]

    if (!file) return

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ]

    if (!allowedTypes.includes(file.type)) {
      toast.error('Only JPG, PNG and WebP images are allowed.')
      e.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5 MB.')
      e.target.value = ''
      return
    }

    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))

    toast.success('Image selected successfully!')
  }

  // Upload image to Cloudinary
  const uploadImageToCloudinary = async (file) => {
    const uploadData = new FormData()

    uploadData.append('file', file)
    uploadData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET)

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      {
        method: 'POST',
        body: uploadData,
      }
    )

    const result = await response.json()

    if (!response.ok) {
      console.error('Cloudinary upload error:', result)

      throw new Error(
        result.error?.message || 'Image upload failed.'
      )
    }

    if (!result.secure_url) {
      throw new Error('Cloudinary did not return an image URL.')
    }

    return result.secure_url
  }

  const openAddForm = () => {
    setEditingId(null)
    setForm(initialForm)
    setImageFile(null)
    setImagePreview('')
    setGalleryFiles([])
    setGalleryPreviews([])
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
      height: product.height ?? '',
      length: product.length ?? '',
      image: product.image || '',
      images: Array.isArray(product.images) && product.images.length
        ? product.images
        : (product.image ? [product.image] : []),
      variantGroupId: product.variantGroupId || '',
      description: product.description || '',
      color: product.color || '',
      material: product.material || '',
      isFeatured: Boolean(product.isFeatured),
      isNew: Boolean(product.isNew),
    })

    setImageFile(null)
    setImagePreview('')
    setGalleryFiles([])
    setGalleryPreviews([])
    setShowForm(true)

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
    setForm(initialForm)
    setImageFile(null)
    setImagePreview('')
    setGalleryFiles([])
    setGalleryPreviews([])
  }

  const handleGallerySelect = (e) => {
    const selectedFiles = Array.from(e.target.files || [])

    if (!selectedFiles.length) return

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ]

    const validFiles = selectedFiles.filter((file) => {
      if (!allowedTypes.includes(file.type)) {
        toast.error(
          `${file.name}: Only JPG, PNG and WebP images are allowed.`
        )
        return false
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.error(
          `${file.name}: Image must be less than 5 MB.`
        )
        return false
      }

      return true
    })

    setGalleryFiles((previous) => [...previous, ...validFiles])

    setGalleryPreviews((previous) => [
      ...previous,
      ...validFiles.map((file) => URL.createObjectURL(file)),
    ])

    e.target.value = ''
  }

  const removeGalleryImage = (index) => {
    setGalleryFiles((previous) =>
      previous.filter((_, i) => i !== index)
    )

    setGalleryPreviews((previous) =>
      previous.filter((_, i) => i !== index)
    )
  }

  const removeSavedGalleryImage = (url) => {
    if (url === form.image) return

    setForm((previous) => ({
      ...previous,
      images: (previous.images || []).filter(
        (imageUrl) => imageUrl !== url
      ),
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (
      !form.name.trim() ||
      !form.price ||
      form.stock === '' ||
      (!form.image.trim() && !imageFile)
    ) {
      toast.error(
        'Please fill in all required fields and select an image.'
      )
      return
    }

    if (
      Number(form.price) <= 0 ||
      Number(form.stock) < 0
    ) {
      toast.error('Enter a valid price and stock quantity.')
      return
    }

    if (
      !Number.isFinite(Number(form.price)) ||
      !Number.isFinite(Number(form.stock))
    ) {
      toast.error('Enter valid price and stock values.')
      return
    }

    if (
      Number(form.rating) < 0 ||
      Number(form.rating) > 5
    ) {
      toast.error('Rating must be between 0 and 5.')
      return
    }

    try {
      setSaving(true)

      let imageUrl = form.image.trim()

      const existingImages = Array.isArray(form.images)
        ? [...form.images]
        : []

      // Upload a new main image
      if (imageFile) {
        toast.loading('Uploading image to Cloudinary...', {
          id: 'cloudinary-upload',
        })

        imageUrl = await uploadImageToCloudinary(imageFile)

        toast.success('Main image uploaded successfully!', {
          id: 'cloudinary-upload',
        })
      }

      // Upload new gallery images
      const uploadedGalleryImages = []

      for (
        let index = 0;
        index < galleryFiles.length;
        index += 1
      ) {
        toast.loading(
          `Uploading gallery image ${index + 1}/${galleryFiles.length}...`,
          { id: 'cloudinary-gallery-upload' }
        )

        uploadedGalleryImages.push(
          await uploadImageToCloudinary(galleryFiles[index])
        )
      }

      // Main image first, without duplicate URLs
      const allImages = [...new Set([
        imageUrl,
        ...existingImages,
        ...uploadedGalleryImages,
      ].filter(Boolean))]

      const productData = {
        name: form.name.trim(),
        category: form.category,
        price: Number(form.price),
        oldPrice: Number(form.oldPrice || 0),
        rating: Number(form.rating || 4.5),
        stock: Number(form.stock),

        // Height and Length accept any text, including cm and inch
        height: form.height.trim(),
        length: form.length.trim(),

        image: imageUrl,
        images: allImages,
        variantGroupId: form.variantGroupId.trim(),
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
      setImageFile(null)
      setImagePreview('')
      setGalleryFiles([])
      setGalleryPreviews([])
      setShowForm(false)

      await fetchProducts()
    } catch (error) {
      console.error('Product save error:', error)

      toast.error(
        error.message || 'Could not save product. Check Firestore rules.'
      )
    } finally {
      toast.dismiss('cloudinary-upload')
      toast.dismiss('cloudinary-gallery-upload')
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
        previous.filter(
          (product) => product.firestoreId !== productId
        )
      )

      toast.success('Product deleted successfully!')
    } catch (error) {
      console.error('Product delete error:', error)
      toast.error('Could not delete product.')
    }
  }

  const inputClass =
    'w-full min-w-0 rounded-lg border border-gray-200 p-3 text-sm outline-none transition focus:border-[#B89B72]'

  const displayedImage = imagePreview || form.image

  const savedGalleryImages = Array.isArray(form.images)
    ? form.images.filter(
        (url) => url && url !== form.image
      )
    : []

  return (
    <div className="min-h-screen bg-[#F5F0E8] p-3 sm:p-5 md:p-6 lg:p-8">

      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <p className="mb-2 text-xs text-gray-500 sm:text-sm">
              Naher Bags / Admin / Products
            </p>

            <h1 className="text-2xl font-bold text-[#171717] sm:text-3xl">
              Manage Products
            </h1>

            <p className="mt-2 text-xs text-gray-600 sm:text-sm">
              Add, edit and manage your store products.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex">

            <button
              onClick={fetchProducts}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-3 text-xs font-semibold transition hover:bg-gray-50 disabled:opacity-50 sm:px-4 sm:text-sm"
            >
              <RefreshCw
                size={16}
                className={loading ? 'animate-spin' : ''}
              />
              Refresh
            </button>

            <button
              onClick={openAddForm}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#171717] px-3 py-3 text-xs font-semibold text-white transition hover:bg-[#B89B72] sm:px-4 sm:text-sm"
            >
              <Plus size={17} />
              Add Product
            </button>

          </div>
        </div>

        {/* Add / Edit Form */}
        {showForm && (
          <div className="mb-6 rounded-xl bg-white p-4 shadow-sm sm:mb-8 sm:rounded-2xl sm:p-6 md:p-7">

            <div className="mb-5 flex items-center justify-between gap-3 sm:mb-6">

              <h2 className="text-lg font-bold sm:text-xl">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>

              <button
                type="button"
                onClick={closeForm}
                className="shrink-0 rounded-lg p-2 transition hover:bg-gray-100"
                aria-label="Close form"
              >
                <X size={21} />
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">

                <div>
                  <label className="mb-2 block text-xs font-semibold sm:text-sm">
                    Product Name *
                  </label>

                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    placeholder="Elegant Ladies Handbag"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold sm:text-sm">
                    Category *
                  </label>

                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold sm:text-sm">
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
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold sm:text-sm">
                    Old Price (৳)
                  </label>

                  <input
                    type="number"
                    name="oldPrice"
                    value={form.oldPrice}
                    onChange={handleChange}
                    min="0"
                    placeholder="2300"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold sm:text-sm">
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
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold sm:text-sm">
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
                    className={inputClass}
                  />
                </div>

                {/* Bag Dimensions */}
                <div>
                  <label className="mb-2 block text-xs font-semibold sm:text-sm">
                    Height
                  </label>

                  <input
                    type="text"
                    name="height"
                    value={form.height}
                    onChange={handleChange}
                    placeholder="e.g. 10 cm or 10 inch"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold sm:text-sm">
                    Length
                  </label>

                  <input
                    type="text"
                    name="length"
                    value={form.length}
                    onChange={handleChange}
                    placeholder="e.g. 12 cm or 12 inch"
                    className={inputClass}
                  />
                </div>

                {/* Cloudinary Image Upload */}
                <div className="sm:col-span-2">

                  <label className="mb-2 block text-xs font-semibold sm:text-sm">
                    Upload Main Product Image *
                  </label>

                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-4 py-7 text-center transition hover:border-[#B89B72] hover:bg-[#F5F0E8]">

                    <ImagePlus
                      size={34}
                      className="mb-3 text-[#B89B72]"
                    />

                    <span className="text-sm font-semibold text-gray-700">
                      {imageFile
                        ? imageFile.name
                        : 'Choose Product Image'}
                    </span>

                    <span className="mt-2 text-xs text-gray-500">
                      JPG, PNG or WebP · Maximum 5 MB
                    </span>

                    <span className="mt-4 flex items-center gap-2 rounded-lg bg-[#171717] px-5 py-2.5 text-xs font-semibold text-white">
                      <Upload size={15} />
                      Select Image
                    </span>

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageSelect}
                      className="hidden"
                    />

                  </label>

                  {/* Optional image URL fallback */}
                  <div className="mt-4">
                    <label className="mb-2 block text-xs font-semibold sm:text-sm">
                      Or Paste Image URL
                    </label>

                    <input
                      type="url"
                      name="image"
                      value={form.image}
                      onChange={(e) => {
                        handleChange(e)
                        setImageFile(null)
                        setImagePreview('')

                        setForm((previous) => ({
                          ...previous,
                          images: e.target.value.trim()
                            ? [
                                e.target.value.trim(),
                                ...(previous.images || []).filter(
                                  (url) =>
                                    url !== previous.image &&
                                    url !== e.target.value.trim()
                                ),
                              ]
                            : [],
                        }))
                      }}
                      placeholder="https://example.com/bag.jpg"
                      className={inputClass}
                    />
                  </div>

                  {imageFile && (
                    <button
                      type="button"
                      onClick={() => {
                        setImageFile(null)
                        setImagePreview('')
                      }}
                      className="mt-2 text-xs font-semibold text-red-600 hover:underline"
                    >
                      Remove selected image
                    </button>
                  )}

                  <p className="mt-2 text-xs text-gray-500">
                    Your selected image will be uploaded to Cloudinary when you save the product.
                  </p>

                </div>

                {/* Additional Product Gallery Images */}
                <div className="mt-6 rounded-xl border border-gray-200 p-4 sm:col-span-2">

                  <label className="mb-2 block text-xs font-semibold sm:text-sm">
                    Additional Product Photos
                  </label>

                  <p className="mb-3 text-xs text-gray-500">
                    Add side, back, inside and close-up photos. You can select multiple images.
                  </p>

                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-4 py-6 text-center transition hover:border-[#B89B72] hover:bg-[#F5F0E8]">

                    <ImagePlus
                      size={30}
                      className="mb-2 text-[#B89B72]"
                    />

                    <span className="text-sm font-semibold text-gray-700">
                      Choose Multiple Photos
                    </span>

                    <span className="mt-1 text-xs text-gray-500">
                      JPG, PNG or WebP · Maximum 5 MB each
                    </span>

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      onChange={handleGallerySelect}
                      className="hidden"
                    />

                  </label>

                  {(savedGalleryImages.length > 0 ||
                    galleryPreviews.length > 0) && (
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">

                      {savedGalleryImages.map((url, index) => (
                        <div
                          key={`saved-${url}-${index}`}
                          className="relative min-w-0"
                        >
                          <img
                            src={url}
                            alt={`Saved product view ${index + 1}`}
                            className="h-24 w-full rounded-lg border object-cover"
                          />

                          <button
                            type="button"
                            onClick={() => removeSavedGalleryImage(url)}
                            className="absolute right-1 top-1 rounded-full bg-red-600 p-1 text-white"
                            aria-label={`Remove saved gallery photo ${index + 1}`}
                          >
                            <X size={13} />
                          </button>

                          <p className="mt-1 truncate text-[11px] text-gray-500">
                            Saved photo {index + 1}
                          </p>
                        </div>
                      ))}

                      {galleryPreviews.map((url, index) => (
                        <div
                          key={`new-${url}`}
                          className="relative min-w-0"
                        >
                          <img
                            src={url}
                            alt={`New gallery photo ${index + 1}`}
                            className="h-24 w-full rounded-lg border object-cover"
                          />

                          <button
                            type="button"
                            onClick={() => removeGalleryImage(index)}
                            className="absolute right-1 top-1 rounded-full bg-red-600 p-1 text-white"
                            aria-label={`Remove gallery photo ${index + 1}`}
                          >
                            <X size={13} />
                          </button>

                          <p className="mt-1 truncate text-[11px] text-green-700">
                            New photo {index + 1}
                          </p>
                        </div>
                      ))}

                    </div>
                  )}

                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold sm:text-sm">
                    Color
                  </label>

                  <input
                    name="color"
                    value={form.color}
                    onChange={handleChange}
                    placeholder="Black"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold sm:text-sm">
                    Variant Group ID
                  </label>

                  <input
                    name="variantGroupId"
                    value={form.variantGroupId}
                    onChange={handleChange}
                    placeholder="e.g. DIOR-001 (same for all colors)"
                    className={inputClass}
                  />

                  <p className="mt-1 text-[11px] text-gray-500">
                    Use the same ID for the same bag in different colors. Leave blank for a single-color product.
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold sm:text-sm">
                    Material
                  </label>

                  <input
                    name="material"
                    value={form.material}
                    onChange={handleChange}
                    placeholder="Premium Leather"
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs font-semibold sm:text-sm">
                    Description
                  </label>

                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Write product details..."
                    className={inputClass}
                  />
                </div>

                <div className="flex flex-wrap gap-x-6 gap-y-3 sm:col-span-2">

                  <label className="flex items-center gap-2 text-xs sm:text-sm">
                    <input
                      type="checkbox"
                      name="isFeatured"
                      checked={form.isFeatured}
                      onChange={handleChange}
                      className="h-4 w-4 accent-[#B89B72]"
                    />
                    Featured Product
                  </label>

                  <label className="flex items-center gap-2 text-xs sm:text-sm">
                    <input
                      type="checkbox"
                      name="isNew"
                      checked={form.isNew}
                      onChange={handleChange}
                      className="h-4 w-4 accent-[#B89B72]"
                    />
                    New Arrival
                  </label>

                </div>

              </div>

              {/* Image Preview */}
              {displayedImage && (
                <div className="mt-5">

                  <p className="mb-2 text-xs font-semibold sm:text-sm">
                    Image Preview
                  </p>

                  <img
                    src={displayedImage}
                    alt="Product preview"
                    className="h-32 w-32 rounded-xl border object-cover sm:h-36 sm:w-36"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />

                  {imageFile && (
                    <p className="mt-2 text-xs text-green-700">
                      New image selected. It will upload to Cloudinary when saved.
                    </p>
                  )}

                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={saving}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-[#171717] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#B89B72] disabled:cursor-not-allowed disabled:opacity-50 sm:mt-7 sm:w-auto"
              >
                {saving ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    {imageFile ? 'Uploading & Saving...' : 'Saving...'}
                  </>
                ) : (
                  editingId ? 'Update Product' : 'Save Product'
                )}
              </button>

            </form>
          </div>
        )}

        {/* Total Products */}
        <div className="mb-5 flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm sm:p-5">

          <Package className="shrink-0 text-[#B89B72]" size={25} />

          <div>
            <p className="text-xs text-gray-500 sm:text-sm">
              Total Products
            </p>

            <p className="text-xl font-bold sm:text-2xl">
              {products.length}
            </p>
          </div>

        </div>

        {/* Products List */}
        <div className="overflow-hidden rounded-xl bg-white shadow-sm sm:rounded-2xl">

          {loading ? (

            <p className="p-10 text-center text-sm text-gray-500">
              Loading products...
            </p>

          ) : products.length === 0 ? (

            <div className="p-8 text-center sm:p-12">

              <Package
                size={42}
                className="mx-auto text-gray-300"
              />

              <p className="mt-4 text-sm font-semibold text-gray-600">
                No products found
              </p>

              <p className="mt-1 text-xs text-gray-400 sm:text-sm">
                Add your first product to get started.
              </p>

            </div>

          ) : (

            <>
              {/* Mobile Product Cards */}
              <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 sm:p-4 lg:hidden">

                {products.map((product) => (

                  <div
                    key={product.firestoreId}
                    className="min-w-0 overflow-hidden rounded-xl border border-gray-100 bg-white p-3 shadow-sm"
                  >

                    <div className="flex gap-3">

                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-24 w-24 shrink-0 rounded-lg bg-gray-100 object-cover sm:h-28 sm:w-28"
                      />

                      <div className="min-w-0 flex-1">

                        <h3 className="break-words text-sm font-semibold text-[#171717]">
                          {product.name}
                        </h3>

                        <p className="mt-1 text-xs text-gray-500">
                          {product.category}
                        </p>

                        <p className="mt-2 text-sm font-bold text-[#171717]">
                          {formatMoney(product.price)}
                        </p>

                        <p className={`mt-1 text-xs font-medium ${
                          Number(product.stock || 0) > 0
                            ? 'text-green-700'
                            : 'text-red-600'
                        }`}>
                          Stock: {product.stock ?? 0}
                        </p>

                      </div>

                    </div>

                    <div className="mt-3 flex justify-end gap-2 border-t pt-3">

                      <button
                        onClick={() => openEditForm(product)}
                        className="flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                        title="Edit product"
                      >
                        <Pencil size={15} />
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(product.firestoreId)}
                        className="flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                        title="Delete product"
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>

                    </div>

                  </div>

                ))}

              </div>

              {/* Desktop Product Table */}
              <div className="hidden overflow-x-auto lg:block">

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
                          {formatMoney(product.price)}
                        </td>

                        <td className="px-5 py-4">
                          <span className={
                            Number(product.stock || 0) > 0
                              ? 'text-green-700'
                              : 'text-red-600'
                          }>
                            {product.stock ?? 0}
                          </span>
                        </td>

                        <td className="px-5 py-4">

                          <div className="flex gap-2">

                            <button
                              onClick={() => openEditForm(product)}
                              className="rounded-lg bg-blue-50 p-2 text-blue-700 transition hover:bg-blue-100"
                              title="Edit product"
                            >
                              <Pencil size={17} />
                            </button>

                            <button
                              onClick={() => handleDelete(product.firestoreId)}
                              className="rounded-lg bg-red-50 p-2 text-red-700 transition hover:bg-red-100"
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
            </>
          )}

        </div>

      </div>

    </div>
  )
}

export default AdminProducts
