const productsCache = {
  products: null,
  timestamp: null,
};

const CACHE_TIME = 30 * 1000;

function cleanCache() {
  productsCache.products = null;
  productsCache.timestamp = null;
}

module.exports = { productsCache, CACHE_TIME, cleanCache };
