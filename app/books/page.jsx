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
            className="px-2 py-1 text-sm md:text-[0.85rem] lg:text-[0.9rem]"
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
      <div className="flex min-h-screen w-full flex-col items-center justify-start">
        <div className="mx-auto mb-[60px] mt-[30px] w-full max-w-[40rem] px-4 pb-0">
          <div className="pt-2">
            <Link
              href="/"
              className="px-2 text-left text-sm underline hover:no-underline md:text-[0.80rem] lg:text-[0.85rem]"
            >
              back
            </Link>
          </div>
          <h1 className="px-2 pt-4 pb-2 text-2xl font-bold text-left ">
            books
          </h1>
          <hr className="mt-4 mb-1 border-gray-400 dark:border-gray-100" />
          <div class="divide-y divide-gray-900">
            {!loading && (
              <div className="mx-auto w-full max-w-full space-y-5">
                <section>
                  <h2 className="px-2 pt-2 pb-2 text-xl font-bold">
                    currently reading
                  </h2>
                  {renderBooks("currently-reading", current)}
                </section>
                <section>
                  <h2 className="px-2 pt-2 pb-2 text-xl font-bold">
                    favorites
                  </h2>
                  {renderBooks("favorites", favorites)}
                </section>
              </div>
            )}
          </div>
        </div>
      </div>
      {loading && (
        <div
          className="pointer-events-none fixed inset-0 z-10 flex flex-col items-center justify-center gap-4"
          aria-busy="true"
          role="status"
        >
          <span
            aria-hidden="true"
            className="h-12 w-12 animate-spin rounded-full border-4 border-gray-300 border-t-gray-900 dark:border-gray-700 dark:border-t-white"
          />
          <span className="text-base text-gray-900 dark:text-white">
            Loading books...
          </span>
        </div>
      )}
    </div>
  );
}

export default Books;
