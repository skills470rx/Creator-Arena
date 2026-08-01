exports.handler = async (event) => {
  try {
    if (event.httpMethod !== 'POST') {
      return {
        statusCode: 405,
        body: JSON.stringify({ success: false, message: "Method Not Allowed" })
      };
    }

    const creator = JSON.parse(event.body || "{}");
    
    const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
    const GITHUB_OWNER = process.env.GITHUB_OWNER;
    const GITHUB_REPO = process.env.GITHUB_REPO;
    const FILE_PATH = 'creators.json';

    if (!GITHUB_TOKEN || !GITHUB_OWNER || !GITHUB_REPO) {
      return {
        statusCode: 500,
        body: JSON.stringify({ 
          success: false, 
          message: "Missing GitHub configuration (TOKEN, OWNER, or REPO)" 
        })
      };
    }

    // 1. Get current creators.json from GitHub
    const getUrl = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${FILE_PATH}`;
    
    const getRes = await fetch(getUrl, {
      headers: {
        'Authorization': `token ${GITHUB_TOKEN}`,
        'Accept': 'application/vnd.github.v3+json'
      }
    });

    let creators = [];
    let sha = null;

    if (getRes.status === 200) {
      const fileData = await getRes.json();
      sha = fileData.sha;
      const content = Buffer.from(fileData.content, 'base64').toString('utf8');
      try {
        creators = JSON.parse(content);
      } catch (e) {
        creators = [];
      }
    } else if (getRes.status !== 404) {
      const errText = await getRes.text();
      throw new Error(`Failed to fetch creators.json: ${errText}`);
    }

    // 2. Generate new ID: a/n
    let maxNum = 0;
    creators.forEach(c => {
      let num = 0;
      if (typeof c.id === 'string' && c.id.startsWith('a/')) {
        num = parseInt(c.id.split('/')[1]);
      } else if (typeof c.id === 'number') {
        num = c.id;
      }
      
      if (!isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    });

    const nextId = `a/${maxNum + 1}`;
    
    const newCreator = {
      id: nextId,
      ...creator,
      timestamp: new Date().toISOString()
    };

    creators.push(newCreator);

    // 3. Update file on GitHub
    const updateBody = {
      message: `Add creator: ${newCreator.name} (ID: ${nextId})`,
      content: Buffer.from(JSON.stringify(creators, null, 2)).toString('base64'),
      sha: sha // Required for updating
    };

    const putRes = await fetch(getUrl, {
      method: 'PUT',
      headers: {
        'Authorization': `token ${GITHUB_TOKEN}`,
        'Accept': 'application/vnd.github.v3+json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updateBody)
    });

    if (!putRes.ok) {
      const errText = await putRes.text();
      throw new Error(`Failed to update creators.json on GitHub: ${errText}`);
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        message: "Creator saved to GitHub successfully",
        id: nextId,
        creator: newCreator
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
