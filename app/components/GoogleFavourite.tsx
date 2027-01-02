// "Add us to your Google favourites" line for the guides and updates pages.
// Link format from Google: developers.google.com/search/docs/appearance/preferred-sources
// A plain link, so no Google script runs on our pages.
import "./favourite.css";

const FAVOURITE_URL = "https://www.google.com/preferences/favorites?q=torontogadgets.com";

export default function GoogleFavourite() {
  return (
    <aside className="shell" aria-label="Google favourites">
      <div className="gfav">
        <p><strong>Find this useful?</strong> Add us to your favourites, and Google can show you more from us when you search.</p>
        <a href={FAVOURITE_URL} target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z" /></svg>
          Add us to your Google favourites
        </a>
      </div>
    </aside>
  );
}
