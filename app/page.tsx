
'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';

export default function Home() {

  const [url, setUrl] = useState('');

  const [loading, setLoading] = useState(false);

  const [report, setReport] = useState('');

  const [error, setError] = useState('');

  const analyzeCompetitor = async () => {

    try {

      setLoading(true);
      setError('');
      setReport('');

      const response = await fetch(
        '/api/analyze',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ url })
        }
      );

      const data = await response.json();

      if (data.error) {
        setError(data.error);
      } else {
        setReport(data.report);
      }

    } catch (err) {

      setError('Something went wrong');

    } finally {

      setLoading(false);

    }
  };

  return (
    <main className="min-h-screen p-10 max-w-5xl mx-auto">

      <h1 className="text-5xl font-bold mb-4">
        Competitor Intelligence
      </h1>

      <p className="mb-10 text-gray-600">
        Enter competitor URL and generate
        strategic intelligence report.
      </p>

      <div className="flex gap-4 mb-8">

        <input
          type="text"
          placeholder="https://www.savaari.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="border rounded-xl px-4 py-3 flex-1"
        />

        <button
          onClick={analyzeCompetitor}
          className="bg-black text-white px-6 py-3 rounded-xl"
        >
          Analyze
        </button>

      </div>

      {loading && (
        <div className="border rounded-2xl p-6">

          <h2 className="text-2xl font-semibold mb-2">
            Running Intelligence Pipeline...
          </h2>

          <p>
            This may take 1–3 minutes.
          </p>

        </div>
      )}

      {error && (
        <div className="text-red-500 mb-8">
          {error}
        </div>
      )}

      {report && (
        <article className="prose prose-lg max-w-none border rounded-2xl p-8">
          <ReactMarkdown>
            {report}
          </ReactMarkdown>
        </article>
      )}

    </main>
  );
}

