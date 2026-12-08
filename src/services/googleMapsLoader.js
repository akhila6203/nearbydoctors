
let googleMapsPromise;

export function loadGoogleMaps() {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return Promise.reject(
      new Error("Google Maps Demo Key is missing. Check your .env file.")
    );
  }

  if (window.google?.maps?.importLibrary) {
    return Promise.resolve(window.google.maps);
  }

  if (googleMapsPromise) return googleMapsPromise;

  googleMapsPromise = new Promise((resolve, reject) => {
    const existingScript = document.querySelector(
      'script[data-google-maps="true"]'
    );

    if (existingScript) {
      existingScript.addEventListener(
        "load",
        () => resolve(window.google.maps),
        { once: true }
      );

      existingScript.addEventListener(
        "error",
        () => {
          googleMapsPromise = null;
          reject(new Error("Google Maps failed to load."));
        },
        { once: true }
      );

      return;
    }

    const script = document.createElement("script");

    script.src =
      `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=weekly`;

    script.async = true;
    script.defer = true;
    script.dataset.googleMaps = "true";

    script.onload = () => {
      if (window.google?.maps?.importLibrary) {
        resolve(window.google.maps);
      } else {
        googleMapsPromise = null;
        reject(new Error("Google Maps API did not initialize."));
      }
    };

    script.onerror = () => {
      googleMapsPromise = null;
      reject(
        new Error("Unable to load Google Maps. Check your Demo Key.")
      );
    };

    document.head.appendChild(script);
  });

  return googleMapsPromise;
}
