# Order Email + WhatsApp Setup

Jab customer checkout par order kare to ye 3 cheezein hoti hain:
1. CUSTOMER ko "Your order is confirmed" email jati hai, usi email par jo usne checkout form mein likhi
   (sender: usmanbahoo381@gmail.com)
2. Aap (usmanbahoo381@gmail.com) ko "New Order" email aati hai (customer ka naam, phone, address, items, total)
3. (Optional) Aap ke WhatsApp par message, sirf tab jab `WHATSAPP_PROVIDER=twilio` set ho. Is ke neeche ✅ CONFIRM aur ❌ CANCEL ke links hote hain
   (wohi links email mein buttons ki shakal mein)

## Confirm / Cancel kaise kaam karta hai
- WhatsApp mein link par tap karein > page khulega "Confirm order #XXXXXX?" > button dabayein.
  (Seedha link se change nahi hota, taake WhatsApp ka link-preview galti se order cancel na kar de.)
- Confirm  > order status "Confirmed", customer ko "Your order is confirmed" email jati hai.
- Cancel   > order status "Cancelled", customer ko "Your order has been cancelled" email jati hai.
- Shipped/Delivered order cancel nahi hota. Admin panel ke Orders page mein bhi ab Confirmed/Cancelled dikhte hain.
- Links sign kiye hue hain (JWT_SECRET se), koi aur nahi bana sakta.

### ZAROORI: PUBLIC_BASE_URL
Phone par link tabhi khulega jab server internet par ho. server/.env mein:
  PUBLIC_BASE_URL=https://aapka-domain.com
Abhi sirf computer par test kar rahe hain to ngrok use karein (ngrok http 5000) aur wo https wala address daalein.
`http://localhost:5000` sirf usi computer ke browser mein khulta hai, phone mein nahi.

## Steps
1. `cd server`  phir  `npm install`
2. `npm run test:notify`   (order diye bina test; customer wali email bhi aap ko hi aayegi)
3. `npm run dev`           (.env badalne par server RESTART karein)
4. Client chalayein: `cd client` > `npm install` > `npm run dev`, phir test order dein.

## Email ka masla (naya)
- Server start hote hi terminal mein likha aata hai: "[notify] ✅ Gmail login OK" ya "❌ Gmail login FAILED: ..." (saath mein wajah).
- Port 465 block ho to khud 587 par dobara try karta hai.
- Customer ko order par confirmation email hamesha jati hai (checkout par diye gaye email par). Band karni ho to .env mein DISABLE_CUSTOMER_EMAIL=true likhein.

## Email nahi aaye to
Server terminal mein `[notify]` wali lines dekhein:
- `Customer email sent to ...`  = chali gayi (customer ka Spam folder bhi dekhein)
- `Invalid login`               = App Password galat / expire. Naya banayein: myaccount.google.com/apppasswords
- `timeout / ECONNREFUSED`      = internet Gmail ka port block kar raha hai

## CUSTOMER KO WHATSAPP - APNE NUMBER SE (sab se aasan, Meta approval nahi chahiye)
Is mein email nahi jati; customer ko WhatsApp par aata hai:
  "Aap ne order #XXXXXX diya hai ... Confirm ke liye 1 likhein, Cancel ke liye 2 likhein"
Customer 1 (ya yes/haan) likhe > order Confirmed. 2 (ya no/nahi) likhe > order Cancelled. Aap ko bhi WhatsApp par khabar aati hai.

Steps (sirf 1 baar):
1. server folder mein:  npm install
                        npm install whatsapp-web.js qrcode-terminal      (Chrome download hota hai, thora waqt lagta hai)
2. server/.env mein ye hona chahiye (pehle se likha hai):  WHATSAPP_CUSTOMER_MODE=web (customer email ab hamesha jati hai)
3. npm run dev  chalayein. Terminal mein ek QR code aayega.
4. Phone mein WhatsApp > Linked devices > Link a device > QR scan karein. "WhatsApp connected" likha aaye to tayyar.
5. Ek test order dein (apna phone number checkout par likhein).
Jis WhatsApp se QR scan karein, wohi number customer ko message bhejega.

ZAROORI:
- Ye UNOFFICIAL tareeqa hai. WhatsApp zyada automatic messages par number restrict/ban kar sakta hai.
  Isliye alag business number use karein aur zyada orders par Meta Cloud API (neeche) par jayen.
- Server (computer) chalta rehna chahiye, warna message nahi jayega. QR dobara tab dena parta hai jab session khatam ho.
- Customer ka phone number checkout par likha hona chahiye.
- .wwebjs_auth folder aap ka WhatsApp login hai: kisi ko na dein, git par push na karein.

## CUSTOMER KO WHATSAPP - BAILEYS (@whiskeysockets/baileys) SE, APNE NUMBER 03166384646 SE  (ab yehi use ho raha hai)
Browser/Chrome ki zaroorat nahi. Jab customer order kare to usay aap ke number se WhatsApp message jata hai
(items, total, address + "Confirm ke liye 1, Cancel ke liye 2 likhein"). Customer 1 / 2 (ya yes / no) likhe to order Confirmed / Cancelled.

Steps (sirf 1 baar):
1. server folder mein:  npm install        (baileys, pino, qrcode-terminal package.json mein add hain)
2. server/.env mein:    WHATSAPP_CUSTOMER_MODE=baileys   (pehle se likha hai)
3. npm run dev chalayein. Terminal mein QR aayega: phone > WhatsApp > Linked devices > Link a device > scan.
   QR ki jagah code chahiye to .env mein BAILEYS_PAIRING_NUMBER=923166384646 daalein; terminal mein code aayega,
   phone mein "Link with phone number instead" par wo code likhein.
4. "[baileys] WhatsApp connected" likha aaye to tayyar. Test order dein (checkout par apna number likhein).

Bina order ke test: server band kar ke  `npm run test:whatsapp 03001234567`  (us number par ek test message jata hai).
Order ke waqt WhatsApp reconnect ho raha ho to server 45 second tak intezar kar ke message bhejta hai.

Zaroori:
- Login server/.baileys_auth folder mein save hota hai (QR dobara nahi lagta). Ye folder kisi ko na dein, git par push na karein.
- Phone se "Linked devices" mein is device ko remove kar dein to server likhega "Logged out": .baileys_auth folder delete karke dobara chalayein.

### "Bad MAC" error aaye to
- Matlab session files WhatsApp se match nahi kar rahin. Aam wajah: ek hi login folder par 2 programs (jaise `npm run dev` + `npm run test:whatsapp`). Ab server aisa hone hi nahi deta (lock) aur reconnect par purana socket band karta hai.
- Agar phir bhi error aaye: server band karein, `npm run whatsapp:reset-sessions` chalayein (login/QR safe rehta hai), phir server dobara chalayein.
- Ye UNOFFICIAL tareeqa hai: zyada automatic messages par WhatsApp number restrict kar sakta hai. Har message se pehle thora random delay lagta hai.
- Server chalta rehna chahiye. Customer ka phone number checkout par likha hona chahiye aur WhatsApp par hona chahiye.

## Customer ko WhatsApp (Confirm / Cancel buttons) - OFFICIAL Meta Cloud API
Customer ko aap ke number se message tabhi AUTOMATIC ja sakta hai jab WhatsApp ka official Business API (Meta Cloud API) lagaya jaye.

### Abhi (bina setup): 1-tap tareeqa
Owner wale WhatsApp message mein ek link aata hai "Customer ko apne WhatsApp se message karein".
Us par tap karein > aap ka WhatsApp khulega, customer ka number aur message tayyar hoga > Send dabayein.
Customer YES/NO likhe to aap Confirm/Cancel wale link se order update kar dein.

### Automatic (Meta Cloud API)
1. developers.facebook.com > Create App (Business) > WhatsApp add karein.
2. Phone number add karein (03166384646 = +92 316 6384646). Aam taur par number pehle normal WhatsApp app se hata hua hona chahiye,
   isliye alag naya number lena behtar hai.
3. Ye 3 cheezein copy karke server/.env mein daalein:
   WA_PHONE_NUMBER_ID  (WhatsApp > API Setup)
   WA_ACCESS_TOKEN     (permanent System User token)
   WA_APP_SECRET       (App settings > Basic > App secret)
4. WhatsApp Manager > Message templates > Create template:
   Name: order_confirmation   Category: Utility   Language: English
   Body: Hello {{1}}, thank you for your order #{{2}} from {{3}}. Total: Rs {{4}}. Please confirm your order using the buttons below.
   Sample: Ali / A1B2C3 / My Store / 2,200
   Buttons: Quick reply "Confirm Order"  +  Quick reply "Cancel Order"
   (Meta approve karega, kuch ghante/din lag sakte hain)
5. Webhook: WhatsApp > Configuration > Callback URL = PUBLIC_BASE_URL/api/whatsapp/webhook,
   Verify token = .env ka WA_VERIFY_TOKEN, phir "messages" field subscribe karein.
6. Server restart. Ab order par customer ko 2 buttons wala message jayega; button dabate hi order Confirmed/Cancelled,
   customer ko reply + email, aur aap ko WhatsApp par khabar.
Zaroori: customer checkout par apna phone number likhe. Meta har conversation ka chhota sa charge leta hai (unki pricing page dekhein).

## Kya badla gaya
- server/services/notificationService.js  (NAYI)  admin email + customer email + WhatsApp
- server/scripts/testNotify.js            (NAYI)  `npm run test:notify`
- server/controllers/orderController.js   checkout ke baad notification call
- server/model/Order.js + admin Orders.jsx  status: Confirmed / Cancelled add
- server/routes/orderRoutes.js            /api/order/:id/respond (confirm/cancel link)

## Multiple stores ka data
- Har user ke apne stores hain. Admin ke store menu se switch karne par har API request selected store ke ID ke saath jati hai; server verify karta hai ke store us user ka hai.
- Create Store flow mein naya store banate waqt apna pasand ka naam enter karein. Naam pehle se ho to `My Store`, `My Store 2` jaisa agla khali naam suggest hota hai; duplicate naam server bhi reject karta hai. Naya store alag ID ke saath khali shuru hota hai; us mein products ya doosra data copy nahi hota.
- Purane, store ID ke baghair records pehli dafa stores load hone par sab se purane registered user ke default **Argan Deluxe** store mein migrate hote hain.
- Products, collections, customers, orders, blog posts, metafields aur themes har selected store ke ID ke mutabiq alag rehte hain.
- Public storefront ko kisi specific store par dikhane ke liye us store ka handle URL mein dein, misal: `http://localhost:5173/?store=argan-deluxe-abc123`. Store handles admin ke store menu mein dikhte hain.
- server/services/whatsappWebService.js   (NAYI) apne number se customer ko WhatsApp (QR), 1/2 reply handle (whatsapp-web.js)
- server/services/whatsappBaileysService.js (NAYI) wahi kaam @whiskeysockets/baileys se (WHATSAPP_CUSTOMER_MODE=baileys)
- server/tests/whatsappBaileys.test.js     (NAYI) Baileys ki tests
- server/tests/orderActions + whatsappWebhook + whatsappWeb tests   nayi tests
- server/services/orderActions.js, controllers/whatsappController.js, routes/whatsappRoutes.js (NAYI)
- server/index.js                         webhook route + raw body (signature check)
- server/package.json                     nodemailer add
- server/.env                             notification wali lines add (Gmail App Password bhara hua hai)
- Theme fixes: prices `Rs`, header `PKR`, product grid/images (themeRenderService.js, horizon.css,
  featured-collection.liquid, header.liquid)

## SECURITY
server/.env mein Gmail App Password aur database password hai. ZIP kisi ko share na karein,
aur .env ko GitHub par push na karein.
