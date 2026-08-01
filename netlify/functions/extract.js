exports.handler = async (event) => {
  try {
    const body = JSON.parse(event.body || "{}");
    const url = body.url;
    const type = body.type;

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
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36"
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

    const platform = detectPlatform(url);

    if (type === "creator") {
      const name = getMeta("og:title") || getTitle()?.split(" - ")[0] || getTitle();
      const profileImage = getMeta("og:image");
      const bio = getMeta("og:description") || getMeta("description");
      
      let followers = null;
      if (platform === "YouTube") {
        const subMatch = html.match(/"subscriberCountText":\s*\{\s*"simpleText":\s*"([^"]+)"/);
        followers = subMatch ? subMatch[1] : null;
      }

      const creatorData = {
        profileImage,
        creatorName: name,
        name: name, // User's example used 'name'
        platform,
        bio,
        followers,
        verified: html.includes("verified") || html.includes("check_circle"),
        website: url
      };

      return {
        statusCode: 200,
        body: JSON.stringify(creatorData)
      };
    }

    const favicon =
      html.match(/<link[^>]+rel=["'].*icon.*["'][^>]+href=["']([^"]+)["']/i)?.[1] ||
      "/favicon.ico";

    const data = {
      url,
      platform,
      title: getMeta("og:title") || getTitle(),
      description: getMeta("og:description"),
      image: getMeta("og:image"),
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
  if(url.includes("youtube.com") || url.includes("youtu.be")) return "YouTube";
  if(url.includes("tiktok.com")) return "TikTok";
  if(url.includes("facebook.com")) return "Facebook";
  if(url.includes("instagram.com")) return "Instagram";
  if(url.includes("github.com")) return "GitHub";
  if(url.includes("x.com") || url.includes("twitter.com")) return "X";
  return "Website";
}
