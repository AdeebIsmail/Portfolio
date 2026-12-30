"use client";

import Link from "next/link";
import axios from "axios";
import { useEffect, useState } from "react";

function Books() {
  const [current, setCurrent] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [shelfErrors, setShelfErrors] = useState({});

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function loadShelf(shelfName, setBooks) {
      try {
        const { data } = await axios.get("/api/books", {
          params: { shelf: shelfName },
          signal: controller.signal,
        });

        if (!Array.isArray(data.books)) {
          throw new Error(`Invalid response for the ${shelfName} shelf`);
        }

        setBooks(data.books);
      } catch (error) {
        if (axios.isCancel(error)) {
          return;
        }

        console.error(`Failed to load the ${shelfName} shelf:`, error);
        setShelfErrors((currentErrors) => ({
          ...currentErrors,
          [shelfName]: "Unable to load this shelf.",
        }));
      }
    }

    // Does not wait, keeps going, returns then callback when promises are done
    Promise.all([
      loadShelf("currently-reading", setCurrent),
      loadShelf("favorites", setFavorites),
    ]).then(() => {
      // if the requests were not canceled continue
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    });

    return () => controller.abort();
  }, []);

  function renderBooks(shelfName, books) {
    if (shelfErrors[shelfName]) {
      return (
        <p className="px-2 py-1 text-sm" role="alert">
          {shelfErrors[shelfName]}
        </p>
      );
    }

    return (
      <div className="space-y-2">
        {books.map((book, index) => (
          <div
            key={book.book_url ?? `${book.title}-${index}`}
            className="px-2 py-1 text-sm md:text-[0.85rem] lg:text-[0.9rem] text-left"
          >
            {book.book_url ? (
              <Link
                href={book.book_url}
                className="underline hover:no-underline"
              >
                {book.title}
              </Link>
            ) : (
              book.title
            )}
            {book.author ? ` — ${book.author}` : ""}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black text-gray-900 dark:text-white transition-colors">
      <div className="flex flex-col justify-start items-center min-h-screen w-full">
        <div className="w-fit min-w-[min(100%,24rem)] max-w-[600px] mx-auto pt-0 pr-1 pl-1 pb-0 mt-[30px] mb-[60px]">
          <div className="pt-2">
            <Link
              href="/"
              className="px-2 underline hover:no-underline text-sm md:text-[0.80rem] lg:text-[0.85rem] text-left"
            >
              back
            </Link>
          </div>
          {loading ? (
            <div
              className="pointer-events-none fixed inset-0 z-10 flex flex-col items-center justify-center gap-4"
              aria-busy="true"
              role="status"
            >
              <span
                aria-hidden="true"
                className="h-12 w-12 animate-spin rounded-full border-4 border-gray-300 border-t-gray-900 dark:border-gray-700 dark:border-t-white"
              />
              <span className="text-base">Loading books...</span>
            </div>
          ) : (
            <div className="space-y-5">
              <section>
                <h2 className="px-2 pt-2 pb-2 text-xl font-bold text-left">
                  currently reading
                </h2>
                {renderBooks("currently-reading", current)}
              </section>
              <section>
                <h2 className="px-2 pt-2 pb-2 text-xl font-bold text-left">
                  favorites
                </h2>
                {renderBooks("favorites", favorites)}
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Books;
