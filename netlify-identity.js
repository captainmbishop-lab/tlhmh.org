let netlifyIdentityLoading = false;
let netlifyIdentityInitialized = false;
const netlifyIdentityCallbacks = [];

function hasIdentityToken() {
  return /(?:confirmation_token|invite_token|recovery_token|email_change_token)=/.test(window.location.hash);
}

function getPostLoginRedirect() {
  const currentPath = window.location.pathname;
  if (currentPath.endsWith("/staff-mail.html") || currentPath.endsWith("/admin.html") || currentPath === "/admin") {
    return null;
  }
  return "/community.html";
}

function initializeNetlifyIdentity() {
  if (netlifyIdentityInitialized || !window.netlifyIdentity) {
    return;
  }

  netlifyIdentityInitialized = true;
  window.netlifyIdentity.init();

  window.netlifyIdentity.on("init", function (user) {
    console.log("Identity initialized:", user);
    if (hasIdentityToken()) {
      window.netlifyIdentity.open();
    }
  });

  window.netlifyIdentity.on("login", function (user) {
    console.log("Logged in:", user);
    window.netlifyIdentity.close();
    const redirectTo = getPostLoginRedirect();
    if (redirectTo) {
      window.location.href = redirectTo;
    }
  });

  window.netlifyIdentity.on("confirm", function () {
    window.netlifyIdentity.close();
    window.location.href = "/login.html?confirmed=true";
  });

  window.netlifyIdentity.on("error", function (error) {
    console.error("Netlify Identity error:", error);
  });

  window.netlifyIdentity.on("logout", function () {
    console.log("Logged out");
    window.location.href = "/login.html";
  });
}

function loadNetlifyIdentity(callback) {
  if (window.netlifyIdentity) {
    callback();
    return;
  }

  netlifyIdentityCallbacks.push(callback);

  if (netlifyIdentityLoading) {
    return;
  }

  netlifyIdentityLoading = true;
  const script = document.createElement("script");
  script.src = "https://identity.netlify.com/v1/netlify-identity-widget.js";
  script.onload = function () {
    netlifyIdentityLoading = false;
    initializeNetlifyIdentity();
    while (netlifyIdentityCallbacks.length) {
      const queuedCallback = netlifyIdentityCallbacks.shift();
      queuedCallback();
    }
  };
  script.onerror = function () {
    netlifyIdentityLoading = false;
    console.error("Netlify Identity failed to load.");
  };
  document.head.appendChild(script);
}

window.openLogin = function () {
  loadNetlifyIdentity(function () {
    window.netlifyIdentity.open("login");
  });
};

window.openSignup = function () {
  loadNetlifyIdentity(function () {
    window.netlifyIdentity.open("signup");
  });
};

window.logoutUser = function () {
  loadNetlifyIdentity(function () {
    window.netlifyIdentity.logout();
  });
};

document.addEventListener("DOMContentLoaded", function () {
  loadNetlifyIdentity(function () {
    initializeNetlifyIdentity();
  });
});
