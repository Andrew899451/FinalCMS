We are using Firebase and vanilla JavaScript.
We are deploying our website to GitHub Pages. 
We are using the Firebase SDK using their CDN. 

We are using the Firebase Realtime Database.
We are using Email/Password with Firebase Authenticaion.

We are going to manually upload imaegs to the GitHub repo, and manually copy the image URLs into our CMS. 

The database stucture is:

Brand
- id
- name
- picture
- url (apple.come, samsung.com etc.)

Devices
- id
- name (iphone 12, samsung)
- release year
- picture
- url
- brand_id

root
- css
- js
- index.html (public list of electronics)
- login.html
- admin.html

The home page is index.html, this will just be a publc list of electronics

The login.html page will use Firebase authentication to allow login using email and password.

The admin.html page will have a dashboard for logged in users to manage brands and electronics. Each need a list, add, edit, and delete. 

When adding images to brands or electronics just provide a text for me to enter a URL. We are not using a browse button or Firebase Storage. 