require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const path = require('path');

const User = require('./models/User');

const app = express();
const PORT = process.env.PORT || 3000;

// Connect to MongoDB
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/express_tp2';
mongoose.connect(mongoUri)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('Mongo connection error:', err));

// View engine
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');

// Static
app.use(express.static(path.join(__dirname, 'public')));

// Middlewares
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: process.env.SESSION_SECRET || 'keyboard cat',
  resave: false,
  saveUninitialized: false,
}));
app.use(passport.initialize());
app.use(passport.session());

// Passport local strategy
passport.use(new LocalStrategy(async (username, password, done) => {
  try {
    const user = await User.findOne({ username });
    if (!user) return done(null, false, { message: 'Incorrect username.' });
    const ok = await user.verifyPassword(password);
    if (!ok) return done(null, false, { message: 'Incorrect password.' });
    return done(null, user);
  } catch (err) {
    return done(err);
  }
}));

passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err);
  }
});

// Simple books local variable
const books = [
  { title: 'Eloquent JavaScript', author: 'Marijn Haverbeke' },
  { title: 'You Don\'t Know JS', author: 'Kyle Simpson' },
  { title: 'Clean Code', author: 'Robert C. Martin' }
];

// Helpers
function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated && req.isAuthenticated()) return next();
  res.redirect('/login');
}

// Routes
app.get('/', (req, res) => {
  res.render('index', { user: req.user });
});

app.get('/register', (req, res) => {
  res.render('register');
});

app.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) return res.status(400).send('Missing fields');
    const exists = await User.findOne({ username });
    if (exists) return res.status(400).send('User already exists');
    const user = new User({ username, email });
    await user.setPassword(password);
    await user.save();
    // registration succeeded - redirect to login
    res.redirect('/login');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

app.get('/login', (req, res) => {
  res.render('login');
});

app.post('/login', passport.authenticate('local', {
  successRedirect: '/books',
  failureRedirect: '/login'
}));

app.get('/books', ensureAuthenticated, (req, res) => {
  res.render('books', { user: req.user, books });
});

app.get('/logout', (req, res, next) => {
  req.logout(function(err) {
    if (err) return next(err);
    res.redirect('/');
  });
});

// --- Additional exercises and examples
const Grocery = require('./models/Grocery');

// Response methods examples overview
app.get('/examples/response-methods', (req, res) => {
  res.render('index', { user: req.user, info: 'See /examples/send /examples/json /examples/sendfile /examples/download' });
});

app.get('/examples/send', (req, res) => {
  res.send('This is a plain text response from res.send()');
});

app.get('/examples/json', (req, res) => {
  res.json({ message: 'This is JSON from res.json()', date: new Date() });
});

app.get('/examples/sendfile', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'examples.txt'));
});

app.get('/examples/download', (req, res) => {
  res.download(path.join(__dirname, 'public', 'examples.txt'), 'example.txt');
});

// Query parameters example
app.get('/search', (req, res) => {
  const page = req.query.page;
  const limit = req.query.limit;
  res.json({ page: page || null, limit: limit || null });
});

// Templating example using first_view (TP note)
app.get('/first_template', (req, res) => {
  res.render('first_view');
});

// Groceries - demonstrates POST (creating a resource)
app.get('/groceries', async (req, res) => {
  try {
    const groceries = await Grocery.find().sort({ createdAt: -1 }).lean();
    res.render('groceries', { groceries });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

app.post('/groceries', async (req, res) => {
  console.log('Received body:', req.body); // as in exercise, show undefined if body not sent
  try {
    const { name, quantity } = req.body;
    if (!name) return res.status(400).send('Missing name');
    const g = new Grocery({ name, quantity: Number(quantity) || 1 });
    await g.save();
    // creation — send 201 status and redirect to list
    res.status(201).redirect('/groceries');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Start
app.listen(PORT, () => {
  console.log(`Server started on http://localhost:${PORT}`);
});
