/**
 * 将本地图片 file 压缩成 base64
 * 为什么必须压缩：localStorage 一般只有 5MB，原图 base64 会瞬间撑爆
 */
export function compressImage(file, { maxSize = 1080, quality = 0.7 } = {}) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      return reject(new Error('不是图片文件'))
    }
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        let { width, height } = img
        // 等比缩放到长边不超过 maxSize
        if (width > maxSize || height > maxSize) {
          const ratio = Math.min(maxSize / width, maxSize / height)
          width = Math.round(width * ratio)
          height = Math.round(height * ratio)
        }
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        // 先铺白底，否则透明 PNG 转 jpeg 会变黑
        ctx.fillStyle = '#FFFFFF'
        ctx.fillRect(0, 0, width, height)
        ctx.drawImage(img, 0, 0, width, height)
        resolve({
          base64: canvas.toDataURL('image/jpeg', quality),
          width,
          height
        })
      }
      img.onerror = () => reject(new Error('图片解析失败'))
      img.src = reader.result
    }
    reader.onerror = () => reject(new Error('文件读取失败'))
    reader.readAsDataURL(file)
  })
}