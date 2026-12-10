module.exports = (config) =>
  config.set({
    frameworks: ["jasmine"],
    files: [{ pattern: "tests-jasmine/**/*.spec.js", watched: false }],
    preprocessors: { "tests-jasmine/**/*.spec.js": ["esbuild"] },
    esbuild: {
      target: "es2020",
      loader: { ".js": "jsx" },
      jsx: "automatic",
      define: {
        "process.env.NODE_ENV": '"test"',
        "import.meta.env.VITE_API_URL": '"http://localhost:8080/api/v1"',
      },
    },
    reporters: ["progress"],
    browsers: [process.env.CI ? "ChromeHeadlessCI" : "ChromeHeadless"],
    customLaunchers: {
      ChromeHeadlessCI: {
        base: "ChromeHeadless",
        flags: ["--no-sandbox", "--disable-dev-shm-usage"],
      },
    },
    singleRun: true,
    client: { jasmine: { random: false } },
    browserNoActivityTimeout: 60000,
  });
