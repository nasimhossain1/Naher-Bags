
export function optimizeImage(url) {
  if (!url || typeof url !== 'string') {
    return url
  }

  // Only optimize Cloudinary images
  if (!url.includes('res.cloudinary.com')) {
    return url
  }

  // Avoid adding transformations more than once
  if (/\/upload\/[^/]*(f_auto|q_auto)/.test(url)) {
    return url
  }

  return url.replace('/upload/', '/upload/f_auto,q_auto/')
}
