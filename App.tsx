
import React, { useState, useCallback, useRef } from 'react';
import { generatePayerCoinImage } from './services/geminiService';
import { UploadIcon, SparklesIcon, LogoIcon, DownloadIcon } from './components/icons';

const App: React.FC = () => {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please upload a valid image file.');
        return;
      }
      setOriginalFile(file);
      setImagePreview(URL.createObjectURL(file));
      setGeneratedImage(null);
      setError(null);
    }
  };

  const handleGenerate = useCallback(async () => {
    if (!originalFile) {
      setError('Please upload an image first.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    const fullPrompt = `Transform the uploaded image into a dramatic, solemn scene in the style of PayerCoin.

**Primary Goal:**
Make the person or character from the uploaded image appear as if they are praying. Their hands should be clasped together in a classic prayer pose, rendered realistically and with detailed shading.

**Composition:**
1.  **Subject:** The praying character should be the central focus. Retain their key features for recognizability.
2.  **Background:** Place the subject within a dark, gothic-style church interior. The background should be atmospheric and dimly lit, with features like stone arches and stained glass windows visible but not distracting.
3.  **Central Text:** Superimpose the word "Pray" in large, bold, yellow gothic lettering across the middle of the image, partially overlapping the subject.
4.  **Overlay:** Add a white or light-gray candlestick stock chart graph overlaying the entire scene. The chart should show volatile price action, suggesting a market crash.

**Style & Mood:**
*   **Art Style:** Photorealistic with a gritty, textured feel. High contrast between the dark background and the highlighted subject/text.
*   **Color Palette:** Mostly monochromatic, using blacks, grays, and whites. The only strong color should be the yellow/gold of the "Pray" text.
*   **Mood:** Solemn, dramatic, intense, and slightly desperate, blending religious iconography with the anxiety of financial markets.`;

    try {
      const generatedBase64 = await generatePayerCoinImage(originalFile, fullPrompt);
      setGeneratedImage(`data:image/png;base64,${generatedBase64}`);
    } catch (e) {
      setError('Failed to generate image. The model may have refused the request. Please try a different image or prompt.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [originalFile]);

  const handleDownload = () => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = 'prayer.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-black text-gray-100 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <LogoIcon className="h-24 text-yellow-400" />
          </div>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            Turn your PFP into a legendary crypto prayer scene. Upload an image and let the AI create a masterpiece.
          </p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Panel */}
          <div className="bg-gray-800/50 rounded-2xl p-6 shadow-2xl shadow-yellow-400/10 border border-gray-700 flex flex-col gap-6">
            <div>
              <label className="text-lg font-semibold text-gray-200 mb-2 block">Upload Your Image</label>
              <div
                className="relative border-2 border-dashed border-gray-600 rounded-lg p-6 text-center cursor-pointer hover:border-yellow-400 hover:bg-gray-800 transition-all duration-300"
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*"
                  className="hidden"
                />
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="mx-auto max-h-48 rounded-lg object-contain" />
                ) : (
                  <div className="flex flex-col items-center text-gray-500">
                    <UploadIcon className="w-12 h-12 mb-2" />
                    <span className="font-semibold">Click to upload</span>
                    <span className="text-sm">PNG, JPG, GIF, WEBP</span>
                  </div>
                )}
              </div>
            </div>
            
            <button
              onClick={handleGenerate}
              disabled={!originalFile || isLoading}
              className="w-full mt-auto flex items-center justify-center gap-2 bg-yellow-400 text-black font-bold py-3 px-6 rounded-lg hover:bg-yellow-500 transition-all duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed transform hover:scale-105 disabled:scale-100"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Generating...
                </>
              ) : (
                <>
                  <SparklesIcon className="w-6 h-6" />
                  Generate Prayer
                </>
              )}
            </button>
            {error && <p className="text-red-400 text-center mt-2">{error}</p>}
          </div>

          {/* Output Panel */}
          <div className="bg-gray-800/50 rounded-2xl p-6 shadow-2xl shadow-yellow-400/10 border border-gray-700 flex flex-col items-center justify-center min-h-[400px] gap-4">
            {isLoading ? (
              <div className="text-center text-gray-400">
                <div className="animate-pulse">
                  <LogoIcon className="w-32 h-32 mx-auto text-yellow-400/50 mb-4" />
                  <p className="text-lg font-semibold">Summoning the crypto gods...</p>
                  <p className="text-sm">This can take a moment. Please wait.</p>
                </div>
              </div>
            ) : generatedImage ? (
              <>
                <div className="w-full flex-grow flex items-center justify-center overflow-hidden">
                    <img src={generatedImage} alt="Generated Prayer" className="max-w-full max-h-full object-contain rounded-lg" />
                </div>
                <button
                    onClick={handleDownload}
                    className="w-full max-w-sm flex items-center justify-center gap-2 bg-yellow-400 text-black font-bold py-3 px-6 rounded-lg hover:bg-yellow-500 transition-all duration-300 transform hover:scale-105"
                    aria-label="Download Image"
                >
                    <DownloadIcon className="w-6 h-6" />
                    Download
                </button>
              </>
            ) : (
              <div className="text-center text-gray-500">
                <LogoIcon className="w-32 h-32 mx-auto mb-4" />
                <p className="text-lg font-semibold">Your masterpiece awaits</p>
                <p className="text-sm">The generated image will appear here.</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
