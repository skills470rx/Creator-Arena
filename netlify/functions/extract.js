exports.handler = async (event) => {
  try {
    const { url } = JSON.parse(event.body || "{}");

    if (!url) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          success: false,
          message: "URL is required"
        })
      };
    }

    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 CreatorArenaBot"
      }
    });

    const html = await res.text();

    const getMeta = (property) => {
      const regex = new RegExp(
        `<meta[^>]+(?:property|name)=["']${property}["'][^>]+content=["']([^"]+)["']`,
        "i"
      );
      return html.match(regex)?.[1] || null;
    };

    const getTitle = () => {
      const match = html.match(/<title>(.*?)<\/title>/i);
      return match ? match[1].trim() : null;
    };

    const favicon =
      html.match(/<link[^>]+rel=["'].*icon.*["'][^>]+href=["']([^"]+)["']/i)?.[1] ||
      "/favicon.ico";

    const data = {
      url,

      platform: detectPlatform(url),

      title: getMeta("og:title") ||
             getTitle(),

      description:
        getMeta("og:description"),

      image:
        getMeta("og:image"),

      favicon,

      followers: null,

      verified: false,

      score: null
    };

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        creator: data
      })
    };

  } catch (err) {

    return {
      statusCode: 500,
      body: JSON.stringify({
        success: false,
        error: err.message
      })
    };

  }
};

function detectPlatform(url){

  if(url.includes("youtube"))
    return "YouTube";

  if(url.includes("tiktok"))
    return "TikTok";

  if(url.includes("facebook"))
    return "Facebook";

  if(url.includes("instagram"))
    return "Instagram";

  if(url.includes("github"))
    return "GitHub";

  if(url.includes("x.com"))
    return "X";

  return "Website";

}
