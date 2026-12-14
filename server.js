require('dotenv').config();
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;
const recentSearches = [];
function getMockImages(query, page) {
  const perPage = 5;
  const startIndex = (page - 1) * perPage;
  return Array.from({ length: perPage }, (_, idx) => {
    const itemNum = startIndex + idx + 1;
    const encodedQuery = encodeURIComponent(`${query} ${itemNum}`);
    return {
      imageUrl: `https://picsum.photos/seed/${encodedQuery}/600/400`,
      description: `${query} - result #${itemNum} (page ${page})`,
      pageUrl: `https://example.com/photo/${page}-${itemNum}?q=${encodeURIComponent(query)}`
    };
  });
}
app.get('/', (req, res) => {
  res.json({ message: 'Image Search Abstraction Layer is running', endpoints: { search: '/query/:searchTerm?page=1', recent: '/recent/' } });
});
app.get('/query/:searchTerm', (req, res) => {
  const searchTerm = decodeURIComponent(req.params.searchTerm || '').trim();
  const pageNum = Math.max(1, parseInt(req.query.page, 10) || 1);
  if (!searchTerm) return res.status(400).json({ error: 'Search term is required' });
  recentSearches.unshift({ term: searchTerm, when: new Date().toISOString() });
  if (recentSearches.length > 20) recentSearches.length = 20;
  res.json(getMockImages(searchTerm, pageNum));
});
app.get('/recent', (req, res) => {
  res.json(recentSearches.slice(0, 10));
});
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
