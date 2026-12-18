// ReSpec Worker
import hljs from "./respec-highlight.js";

const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;

// Module code keeps top-level declarations private, so copy the definer onto self.
function definerFooter(propName) {
  if (typeof propName !== "string" || !IDENTIFIER.test(propName)) return "";
  return `\n;if (typeof ${propName} === "function") self.${propName} = ${propName};`;
}

self.addEventListener("message", ({ data }) => {
  switch (data.action) {
    case "highlight-load-lang": {
      const { langURL, langScript, propName, lang } = data;
      console.warn(
        `[ReSpec] The "highlight-load-lang" worker action is deprecated ` +
          `and will be removed in a future version. ` +
          `To migrate, fetch your language script in the main thread and ` +
          `send the text as "langScript" instead of "langURL". ` +
          `The "langURL" path may fail in Firefox. ` +
          `See https://github.com/speced/respec/issues/5228`
      );
      (async () => {
        try {
          if (langScript) {
            const blob = new Blob([langScript + definerFooter(propName)], {
              type: "text/javascript",
            });
            const objectURL = URL.createObjectURL(blob);
            try {
              await import(objectURL);
            } finally {
              URL.revokeObjectURL(objectURL);
            }
          } else if (langURL) {
            const { protocol, hostname } = new URL(langURL);
            const isSecure =
              protocol === "https:" ||
              (protocol === "http:" &&
                (hostname === "localhost" ||
                  hostname === "127.0.0.1" ||
                  hostname === "[::1]"));
            if (!isSecure) {
              throw new Error(
                `langURL must be https: or http: on localhost, got "${langURL}"`
              );
            }
            await import(langURL);
          } else {
            throw new Error(
              `No langScript or langURL provided for language "${lang}"`
            );
          }
          if (typeof self[propName] === "function") {
            hljs.registerLanguage(lang, self[propName]);
          } else {
            throw new Error(
              `Language definer "${propName}" is not a function on self`
            );
          }
        } catch (err) {
          console.error("Failed to load or register language", lang, err);
        }
        delete data.langScript;
        delete data.langURL;
        self.postMessage(data);
      })();
      return;
    }
    case "highlight": {
      const { code } = data;
      const langs = data.languages?.length ? data.languages : undefined;
      try {
        const { value, language } = hljs.highlightAuto(code, langs);
        Object.assign(data, { value, language });
      } catch (err) {
        console.error("Could not transform some code?", err);
        Object.assign(data, { value: code, language: "" });
      }
      break;
    }
  }
  self.postMessage(data);
});
