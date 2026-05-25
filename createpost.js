// netlify/functions/createPost.js
const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY; // use service role key in Netlify env
const supabase = createClient(supabaseUrl, supabaseKey);

exports.handler = async (event, context) => {
  const user = context.clientContext && context.clientContext.user;
  if (!user) {
    return { statusCode: 401, body: "Not authorized" };
  }

  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method not allowed" };
  }

  try {
    const data = JSON.parse(event.body);
    const text = (data.text || "").trim();

    if (!text) {
      return { statusCode: 400, body: "Text is required" };
    }

    const { email, sub } = user;

    const { error } = await supabase.from("posts").insert({
      user_id: sub,
      user_email: email,
      text
    });

    if (error) {
      console.error(error);
      return { statusCode: 500, body: "Error saving post" };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ message: "Post created" })
    };
  } catch (err) {
    console.error(err);
    return { statusCode: 500, body: "Server error" };
  }
};
