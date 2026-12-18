import type { Locale } from "./config";

/**
 * ข้อความทั้งหมดของหน้าร้าน (ไทย / อังกฤษ)
 * - en เป็นต้นแบบของ key; th ต้องมี key ครบ (TypeScript ตรวจให้)
 * - {name} = ตัวแปรที่แทนค่าตอนเรียก t("key", { name })
 */
const en = {
  // --- language switch ---
  "lang.switchTo": "เปลี่ยนเป็นภาษาไทย",

  // --- common ---
  "common.cancel": "Cancel",
  "common.loadMore": "Load more",
  "common.noProducts": "No products found",
  "common.back": "Back",
  "common.inches": "in",

  // --- main navbar / footer ---
  "nav.home": "Home",
  "nav.menu": "Menu",
  "nav.dashboard": "Dashboard",
  "nav.profile": "Account menu",
  "nav.signedInAs": "Signed in as",
  "nav.logout": "Log out",
  "nav.myAccount": "My account",
  "nav.login": "Log in",
  "nav.startSelling": "Start selling",
  "footer.company": "Central Art, Inc.",
  "footer.poweredBy": "Powered by",

  // --- search & categories ---
  "search.placeholder": "Search products",
  "search.library": "Library",
  "categories.viewAll": "View All",
  "categories.title": "Categories",

  // --- product list & filters ---
  "list.curatedForYou": "Curated for you",
  "sort.curated": "Curated",
  "sort.trending": "Trending",
  "sort.hotAndNew": "Hot & New",
  "filters.title": "Filters",
  "filters.clear": "Clear",
  "filters.price": "Price",
  "filters.tags": "Tags",
  "filters.minPrice": "Minimum price",
  "filters.maxPrice": "Maximum price",
  "card.from": "From {price}",

  // --- product page ---
  "product.selectOption": "Select option:",
  "product.urlCopied": "URL copied to clipboard",
  "product.noRefunds": "No refunds",
  "product.refund": "{policy} money back guarantee",
  "product.ratings": "{count} ratings",
  "product.description": "Description",
  "product.noDescription": "No description provided",
  "product.customerReviews": "Customer Reviews",
  "product.basedOn": "Based on {count} reviews",
  "product.stars": "{count} star",
  "product.addedToCart": "Added to cart",
  "product.verifiedStore": "Verified store",
  "product.backToSite": "Back to Website",

  // --- your image / crop ---
  "upload.title": "Your image (optional)",
  "upload.upload": "Upload image",
  "upload.change": "Change image",
  "upload.recrop": "Re-crop",
  "upload.remove": "Remove image",
  "upload.hint": "PNG, JPG, WebP up to 10 MB",
  "upload.keepRatio": "Keep my image's proportions",
  "upload.placeholder": "Upload your image",
  "upload.zoom": "Zoom",
  "upload.resetPosition": "Reset position",
  "upload.dragHint": "Drag the image inside the frame to adjust what gets printed",
  "upload.badType": "Only PNG, JPG and WebP are supported",
  "upload.tooLarge": "File must be 10 MB or smaller",
  "crop.title": "Crop your image",
  "crop.help": "Drag to move, use the slider or scroll to zoom",
  "crop.zoom": "Zoom",
  "crop.ratio": "Aspect ratio (inches)",
  "crop.original": "Original",
  "crop.landscape": "Landscape",
  "crop.portrait": "Portrait",
  "crop.apply": "Use this image",
  "crop.applying": "Cropping...",
  "crop.failed": "Couldn't crop the image, please try again",

  // --- framing customizer ---
  "frame.title": "Choose a frame",
  "frame.perInch": "{price}/in",
  "frame.none": "No frames available yet",
  "mat.title": "Choose a mat colour",
  "mat.none": "No mat",
  "size.title": "Image size (inches)",
  "size.width": "Width",
  "size.height": "Height",
  "size.range": "Size must be between {min}–{max} inches",

  // --- price breakdown ---
  "price.product": "Product price",
  "price.area": "{w} × {h} in = {area} sq in × {price}",
  "price.option": "Option",
  "price.frame": "Frame",
  "price.mat": "Mat",
  "price.total": "Total",
  // PricingError messages (keys = the English message from the server)
  "pricing.chooseFrame": "Please choose a frame",
  "pricing.frameNotAvailable": "This frame is not available for this product",
  "pricing.enterSize": "Please enter the artwork size",
  "pricing.sizeRange": "Size must be between {min} and {max} inches",
  "pricing.invalid": "Invalid price",

  // --- cart ---
  "cart.add": "Add to cart",
  "cart.addAnother": "Add another to cart",
  "cart.remove": "Remove from cart",
  "cart.viewInLibrary": "View in Library",

  // --- checkout ---
  "checkout.title": "Checkout",
  "checkout.continueShopping": "Continue Shopping",
  "checkout.total": "Total",
  "checkout.button": "Checkout",
  "checkout.failed": "Checkout failed. Please try again.",
  "checkout.remove": "Remove",
  "checkout.invalidCleared": "Invalid product found, cart cleared",

  // --- library ---
  "library.title": "Library",
  "library.subtitle": "Your purchases and reviews",
  "library.continueShopping": "Continue shopping",
  "library.back": "Back to Library",
  "library.noContent": "No special content",
  "review.ratingRequired": "Rating is required",
  "review.descriptionRequired": "Description is required",
  "review.yourRating": "Your rating:",
  "review.prompt": "Liked it? Give it a rating",
  "review.placeholder": "Want to leave a written review?",
  "review.update": "Update review",
  "review.post": "Post review",
  "review.edit": "Edit",

  // --- auth ---
  "auth.signUp": "Sign up",
  "auth.signIn": "Sign in",
  "auth.backToStore": "Back to the store",
  "auth.welcomeBack": "Welcome back to Central Art.",
  "auth.joinHeadline": "Join over 1,000 creators earning money on Central Art.",
  "auth.email": "Email",
  "auth.password": "Password",
  "auth.username": "Username",
  "auth.storeUrl": "Your store will be available at",
  "auth.login": "Log in",
  "auth.createAccount": "Create account",
};

export type MessageKey = keyof typeof en;

const th: Record<MessageKey, string> = {
  "lang.switchTo": "Switch to English",

  "common.cancel": "ยกเลิก",
  "common.loadMore": "โหลดเพิ่ม",
  "common.noProducts": "ไม่พบสินค้า",
  "common.back": "ย้อนกลับ",
  "common.inches": "นิ้ว",

  "nav.home": "หน้าแรก",
  "nav.menu": "เมนู",
  "nav.dashboard": "แดชบอร์ด",
  "nav.profile": "เมนูบัญชี",
  "nav.signedInAs": "เข้าสู่ระบบในชื่อ",
  "nav.logout": "ออกจากระบบ",
  "nav.myAccount": "บัญชีของฉัน",
  "nav.login": "เข้าสู่ระบบ",
  "nav.startSelling": "เริ่มขายสินค้า",
  "footer.company": "Central Art, Inc.",
  "footer.poweredBy": "ให้บริการโดย",

  "search.placeholder": "ค้นหาสินค้า",
  "search.library": "คลังของฉัน",
  "categories.viewAll": "ดูทั้งหมด",
  "categories.title": "หมวดหมู่",

  "list.curatedForYou": "คัดสรรมาเพื่อคุณ",
  "sort.curated": "แนะนำ",
  "sort.trending": "กำลังนิยม",
  "sort.hotAndNew": "มาใหม่",
  "filters.title": "ตัวกรอง",
  "filters.clear": "ล้าง",
  "filters.price": "ราคา",
  "filters.tags": "แท็ก",
  "filters.minPrice": "ราคาต่ำสุด",
  "filters.maxPrice": "ราคาสูงสุด",
  "card.from": "เริ่มต้น {price}",

  "product.selectOption": "เลือกตัวเลือก:",
  "product.urlCopied": "คัดลอกลิงก์แล้ว",
  "product.noRefunds": "ไม่รับคืนเงิน",
  "product.refund": "รับประกันคืนเงินภายใน {policy}",
  "product.ratings": "{count} คะแนนรีวิว",
  "product.description": "รายละเอียดสินค้า",
  "product.noDescription": "ไม่มีรายละเอียดสินค้า",
  "product.customerReviews": "รีวิวจากลูกค้า",
  "product.basedOn": "จากรีวิวทั้งหมด {count} รายการ",
  "product.stars": "{count} ดาว",
  "product.addedToCart": "เพิ่มลงตะกร้าแล้ว",
  "product.verifiedStore": "ร้านค้ายืนยันตัวตนแล้ว",
  "product.backToSite": "กลับไปหน้าเว็บไซต์",

  "upload.title": "รูปของคุณ (ไม่บังคับ)",
  "upload.upload": "อัปโหลดรูป",
  "upload.change": "เปลี่ยนรูป",
  "upload.recrop": "ครอปใหม่",
  "upload.remove": "ลบรูป",
  "upload.hint": "PNG, JPG, WebP ไม่เกิน 10 MB",
  "upload.keepRatio": "รักษาสัดส่วนตามรูปของฉัน",
  "upload.placeholder": "อัปโหลดรูปของคุณ",
  "upload.zoom": "ซูม",
  "upload.resetPosition": "รีเซ็ตตำแหน่ง",
  "upload.dragHint": "ลากรูปในกรอบเพื่อเลื่อนตำแหน่งที่ต้องการพิมพ์",
  "upload.badType": "รองรับเฉพาะ PNG, JPG, WebP",
  "upload.tooLarge": "ไฟล์ต้องไม่เกิน 10 MB",
  "crop.title": "ครอปรูปของคุณ",
  "crop.help": "ลากเพื่อเลื่อนตำแหน่ง ใช้แถบเลื่อนหรือ scroll เพื่อซูม",
  "crop.zoom": "ซูม",
  "crop.ratio": "สัดส่วนภาพ (นิ้ว)",
  "crop.original": "ตามรูปต้นฉบับ",
  "crop.landscape": "แนวนอน",
  "crop.portrait": "แนวตั้ง",
  "crop.apply": "ใช้รูปนี้",
  "crop.applying": "กำลังครอป...",
  "crop.failed": "ครอปรูปไม่สำเร็จ ลองใหม่อีกครั้ง",

  "frame.title": "เลือกลายกรอบ",
  "frame.perInch": "{price}/นิ้ว",
  "frame.none": "ยังไม่มีลายกรอบให้เลือก",
  "mat.title": "เลือกสีกระดาษขอบ (Mat)",
  "mat.none": "ไม่มี Mat",
  "size.title": "ขนาดภาพ (นิ้ว)",
  "size.width": "กว้าง",
  "size.height": "สูง",
  "size.range": "ขนาดต้องอยู่ระหว่าง {min}–{max} นิ้ว",

  "price.product": "ราคาสินค้า",
  "price.area": "{w} × {h} นิ้ว = {area} ตร.นิ้ว × {price}",
  "price.option": "ตัวเลือก",
  "price.frame": "ค่ากรอบ",
  "price.mat": "ค่า Mat",
  "price.total": "รวม",
  "pricing.chooseFrame": "กรุณาเลือกลายกรอบ",
  "pricing.frameNotAvailable": "ลายกรอบนี้ใช้กับสินค้านี้ไม่ได้",
  "pricing.enterSize": "กรุณาใส่ขนาดภาพ",
  "pricing.sizeRange": "ขนาดต้องอยู่ระหว่าง {min} ถึง {max} นิ้ว",
  "pricing.invalid": "ราคาไม่ถูกต้อง",

  "cart.add": "ใส่ตะกร้า",
  "cart.addAnother": "ใส่ตะกร้าอีกชิ้น",
  "cart.remove": "นำออกจากตะกร้า",
  "cart.viewInLibrary": "ดูในคลังของฉัน",

  "checkout.title": "ชำระเงิน",
  "checkout.continueShopping": "เลือกซื้อสินค้าต่อ",
  "checkout.total": "ยอดรวม",
  "checkout.button": "ชำระเงิน",
  "checkout.failed": "ชำระเงินไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
  "checkout.remove": "ลบ",
  "checkout.invalidCleared": "พบสินค้าที่ไม่ถูกต้อง ล้างตะกร้าแล้ว",

  "library.title": "คลังของฉัน",
  "library.subtitle": "สินค้าที่ซื้อและรีวิวของคุณ",
  "library.continueShopping": "เลือกซื้อสินค้าต่อ",
  "library.back": "กลับไปคลังของฉัน",
  "library.noContent": "ไม่มีเนื้อหาพิเศษ",
  "review.ratingRequired": "กรุณาให้คะแนน",
  "review.descriptionRequired": "กรุณาเขียนรีวิว",
  "review.yourRating": "คะแนนของคุณ:",
  "review.prompt": "ชอบไหม? ให้คะแนนสินค้านี้",
  "review.placeholder": "อยากเขียนรีวิวเพิ่มเติมไหม?",
  "review.update": "อัปเดตรีวิว",
  "review.post": "ส่งรีวิว",
  "review.edit": "แก้ไข",

  "auth.signUp": "สมัครสมาชิก",
  "auth.signIn": "เข้าสู่ระบบ",
  "auth.backToStore": "กลับไปหน้าร้านค้า",
  "auth.welcomeBack": "ยินดีต้อนรับกลับสู่ Central Art",
  "auth.joinHeadline": "ร่วมกับนักสร้างสรรค์กว่า 1,000 คนที่สร้างรายได้บน Central Art",
  "auth.email": "อีเมล",
  "auth.password": "รหัสผ่าน",
  "auth.username": "ชื่อผู้ใช้",
  "auth.storeUrl": "ร้านของคุณจะอยู่ที่",
  "auth.login": "เข้าสู่ระบบ",
  "auth.createAccount": "สร้างบัญชี",
};

export const dictionaries: Record<Locale, Record<MessageKey, string>> = { en, th };

export const isMessageKey = (value: string): value is MessageKey =>
  Object.prototype.hasOwnProperty.call(en, value);

/** PricingError จาก server/สูตรราคา เป็นภาษาอังกฤษ → แปลงเป็น key เพื่อแสดงตามภาษา */
export const pricingErrorKey = (
  message: string
): { key: MessageKey; vars?: Record<string, string> } | null => {
  if (message === "Please choose a frame") return { key: "pricing.chooseFrame" };
  if (message === "This frame is not available for this product")
    return { key: "pricing.frameNotAvailable" };
  if (message === "Please enter the artwork size") return { key: "pricing.enterSize" };
  if (message === "Invalid price") return { key: "pricing.invalid" };
  const m = message.match(/^Size must be between (\S+) and (\S+) inches$/);
  if (m) return { key: "pricing.sizeRange", vars: { min: m[1]!, max: m[2]! } };
  return null;
};
