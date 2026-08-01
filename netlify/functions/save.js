const fs = require('fs');
const path = require('path');

exports.handler = async (event) => {
  try {
    // Only allow POST requests
    if (event.httpMethod !== 'POST') {
      return {
        statusCode: 405,
        body: JSON.stringify({ success: false, message: "Method Not Allowed" })
      };
    }

    const creator = JSON.parse(event.body || "{}");
    
    // Path to creators.json
    // In Netlify functions, __dirname is the function directory
    const filePath = path.resolve(__dirname, '../../creators.json');
    
    let creators = [];
    if (fs.existsSync(filePath)) {
      const fileData = fs.readFileSync(filePath, 'utf8');
      try {
        creators = JSON.parse(fileData);
      } catch (e) {
        creators = [];
      }
    }

    // Generate new ID: a/n
    // Find the highest number used in existing IDs (both numeric and a/n format)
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
    
    // Create new creator object with generated ID
    const newCreator = {
      id: nextId,
      ...creator,
      timestamp: new Date().toISOString()
    };

    // Append to list
    creators.push(newCreator);

    // Save back to creators.json
    // Note: This works in local development but not in standard Netlify production
    // unless using a persistent filesystem or database.
    fs.writeFileSync(filePath, JSON.stringify(creators, null, 2), 'utf8');

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        message: "Creator saved successfully",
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
