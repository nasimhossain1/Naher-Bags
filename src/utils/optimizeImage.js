
export function optimizeImage(url, width = 600) {
  if (!url || typeof url !== 'string') {
    return url
  }

  // Only optimize Cloudinary images
  if (!url.includes('res.cloudinary.com')) {
    return url
  }

  // Remove existing Cloudinary transformations
  const cleanUrl = url.replace(
    /\/upload\/[^/]+\//,
    '/upload/'
  )

  // Add optimized format, quality and width
  return cleanUrl.replace(
    '/upload/',
    `/upload/f_auto,q_auto,w_${width}/`
  )
}
