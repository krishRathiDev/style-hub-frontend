K.K. CLOTHING - SHOPPING WEBSITE (HTML + CSS + JavaScript)
===========================================================

Kaise chalayein:
  index2.html pe double-click karo (browser me khul jayega).
  Internet chahiye (sirf Font Awesome icons ke liye).

Folder structure:
  index2.html   - page ka structure
  style2.css    - design / styling
  script2.js    - saari functionality (search, cart, sign in, orders...)
  images/       - saari photos aur product images

Features:
  - Category cards / "See more" -> us category ke products
  - Search + category filter + sorting
  - Product quick view (photo pe click)
  - Cart (add, quantity +/-, remove, delivery charge)
  - Sign in / Sign out, Checkout, Your Orders
  - Deliver-to location, English/Hindi toggle
  - Today's Deals, Gift Cards, Customer Service
  - Data refresh ke baad bhi save rehta hai (localStorage)

Naya product kaise add karein:
  1. Photo images/ folder me daalo.
  2. script2.js me PRODUCT_LIST me ek line add karo:
     { name: 'Product Name', price: 999, img: 'images/photo.jpg', cats: ['Men'] },
