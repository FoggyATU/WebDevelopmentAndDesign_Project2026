// load express
const express = require('express');
// load handlebars
const exphbs = require('express-handlebars');

//load Gzip compression
const compression = require('compression')

// instantiate express
const app = express();

const PORT = 3000;

//setup compression
app.use(compression());

// configure express to use handlebars as templating engine
app.engine(
  'hbs',
  exphbs.engine({
    extname: '.hbs',
    // use this layout by default - if you have different layout
    // for say home page - you can toggle this in your code
    defaultLayout: 'default',
    // set location of layouts
    layoutsDir: 'views/layouts',
    // set location of partials - header, footer, etc
    partialsDir: 'views/partials',
    // helpers are small functions you can call from a template
    // e.g. {{euro price}} turns 12.5 into €12.50
    helpers: {
      euro: (amount) => '€' + Number(amount).toFixed(2),
    },
  })
);

// load the product catalogue from a JSON file
// each product has: id, name, description, price, image, alt
const products = require('./data/products.json');
const newArrivals = require('./data/products.json').slice(0,3);
// set the view engine to handlesbards
app.set('view engine', 'hbs');
// where to find all of the view
app.set('views',  'views');


// where to find static files - css, images, js

app.use(express.static('public'));

// home page or home route
app.get('/', (req, res) => {

  // set active for navigation
  state={home:true}
  // set specifics for <head>
  head={title: "Home", description: "Home page for the Wizard Store website!"}
  // pass object to to render in "index"

  res.render('index', {state, head, newArrivals});
  // send this to terminal where node app is running
  console.log('home')

});

// contact route
app.get('/contact', (req, res) => {
    state={contact : true}
    head={title:"Contact", description: "Use this form to file any feedback or questions directly to us!"}
    res.render('contact', { state, head});
    console.log('contact')
  });


// shop route - lists products
// optional category parameter which is used to filter products
app.get('/shop/{:category}', (req, res) => {
  const state = { shop: true };
  const head = { title: 'Shop', description: "Explore the products of the Wizard Store!"};
  const category = req.params.category || ''
  let filteredProducts = products;
  if (category != ''){
    filteredProducts = products.filter(function(product){return product.category.toLowerCase() == category.toLowerCase()})
  }
  // pass the filtered products array to the "shop" view
  // the view loops over it with {{#each products}}
  res.render('shop', { state, head, filteredProducts, category});
});

// product detail route - :id is a route parameter
// e.g. /product/3 gives req.params.id === '3'
app.get('/product/:id', (req, res) => {
  // find the one product whose id matches the URL
  const product = products.find((p) => p.id === req.params.id);

  // no match - send a 404 page instead
  if (!product) {
    const head = { title: 'Product not found', message: "This product was not found."};  
    return res.status(404).render('404', { head });
  }

  const state = {}
  const head = { title: product.name, description: "Explore the page for "+product.name+". "+product.description};
  res.render('product', { state, head, product });
});

// cart route - the page itself is mostly empty;
// public/js/cart.js fills it in from localStorage in the browser
app.get('/cart', (req, res) => {
  const state = { cart: true };
  const head = { title: 'Your cart', description: "Review your cart and checkout!"};
  res.render('cart', { state, head});
});

// checkout route - a starting point for your checkout form
app.get('/checkout', (req, res) => {
  const state = { cart: true };
  const head = { title: 'Checkout', description: "Fill your details and checkout!"};
  res.render('checkout', { state, head });
});

app.get('/login', (req, res) => {
  const state = { account: true };
  const head = { title: 'Login', description: "Login into your existing account!"};
  res.render('login', { state, head });
});

app.get('/register', (req, res) => {
  const state = { account: true };
  const head = { title: 'Register', description: "Register for an account to make checkout faster!"};
  res.render('register', { state, head });
});

app.get('/about', (req, res) => {
  const state = { about: true };
  const head = { title: 'About', description: "Read about the history of our website!"};
  res.render('about', { state, head });
});


// sends the product list as JSON so cart.js can look up
// names, prices and images for the ids stored in the cart
// e.g. GET /api/products returns the whole products array
// this is not rendered instead it returns data to the browser in JSON format
app.get('/api/products', (req, res) => {
  res.json(products);
});



// Start the server
// this code will give an error if the port is already in use,
//  for example if you have another terminal running the app

app.listen(PORT, (error) => {
  // error is only set if the server could not start
  if (error) {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use. Is the app already running in another terminal?`);
    } else {
      console.error('Server failed to start:', error.message);
    }
    process.exit(1); // stop the program with a "failed" exit code
  }

  console.log(`Server is running on http://localhost:${PORT}`);
});