import Script from "next/script";

export default function WebsiteAnalytics() {
  return (
    <Script
      src="https://cloud.umami.is/script.js"
      data-website-id="161b4f6b-d1f6-49c4-8bac-53d8edf261df"
      strategy="afterInteractive"
    />
  );
}
