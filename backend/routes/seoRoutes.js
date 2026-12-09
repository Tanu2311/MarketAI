
const express = require("express");
const axios = require("axios");
const cheerio = require("cheerio");

const router = express.Router();

router.post("/analyze", async (req, res) => {
  try {
    let { url, keyword = "" } = req.body;

    if (!url || typeof url !== "string") {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid website URL.",
      });
    }

    url = url.trim();

    if (!/^https?:\/\//i.test(url)) {
      url = `https://${url}`;
    }

    let parsedURL;

    try {
      parsedURL = new URL(url);
    } catch {
      return res.status(400).json({
        success: false,
        message: "Invalid website URL.",
      });
    }

    if (
      !["http:", "https:"].includes(parsedURL.protocol) ||
      parsedURL.username ||
      parsedURL.password
    ) {
      return res.status(400).json({
        success: false,
        message: "Only valid HTTP or HTTPS URLs are allowed.",
      });
    }

    const hostname = parsedURL.hostname.toLowerCase();

    if (
      hostname === "localhost" ||
      hostname.endsWith(".localhost") ||
      hostname.endsWith(".local") ||
      hostname.endsWith(".internal") ||
      hostname.endsWith(".test") ||
      hostname === "0.0.0.0" ||
      hostname.endsWith(".localhost")
    ) {
      return res.status(400).json({
        success: false,
        message: "This website address is not allowed.",
      });
    }

    // Resolve and block private IP addresses.
    const dns = require("dns").promises;
    const net = require("net");

    const addresses = await dns.lookup(hostname, {
      all: true,
      verbatim: true,
    });

    const isPrivateIP = (address) => {
      const version = net.isIP(address);

      if (version === 4) {
        const parts = address.split(".").map(Number);

        return (
          parts[0] === 10 ||
          parts[0] === 127 ||
          parts[0] === 0 ||
          (parts[0] === 169 && parts[1] === 254) ||
          (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) ||
          (parts[0] === 192 && parts[1] === 168)
        );
      }

      if (version === 6) {
        const ip = address.toLowerCase();

        return (
          ip === "::1" ||
          ip.startsWith("fc") ||
          ip.startsWith("fd") ||
          ip.startsWith("fe80:") ||
          ip.startsWith("::ffff:")
        );
      }

      return true;
    };

    if (!addresses.length || addresses.some(item => isPrivateIP(item.address))) {
      return res.status(400).json({
        success: false,
        message: "Private or restricted website addresses are not allowed.",
      });
    }

    const response = await axios.get(url, {
      timeout: 12000,
      maxContentLength: 2 * 1024 * 1024,
      maxBodyLength: 2 * 1024 * 1024,
      maxRedirects: 5,
      responseType: "text",
      headers: {
        "User-Agent": "MarketAI-SEO-Analyzer/1.0",
        Accept: "text/html",
      },
    });

    const contentType = response.headers["content-type"] || "";

    if (!contentType.includes("text/html")) {
      return res.status(400).json({
        success: false,
        message: "The URL did not return an HTML page.",
      });
    }

    const $ = cheerio.load(response.data);

    const title = $("title").first().text().trim();
    const description = $('meta[name="description"]').attr("content")?.trim() || "";
    const canonical = $('link[rel="canonical"]').attr("href") || "";
    const viewport = $('meta[name="viewport"]').attr("content") || "";

    const headings = {
      h1: $("h1").length,
      h2: $("h2").length,
      h3: $("h3").length,
    };

    const images = $("img").toArray();

    const missingAlt = images.filter((img) => {
      return !$(img).attr("alt")?.trim();
    }).length;

    const keywordText = String(keyword || "").trim().toLowerCase();

    const pageText = $("body").text().toLowerCase();

    const keywordAnalysis = keywordText
      ? {
          keyword: keywordText,
          inTitle: title.toLowerCase().includes(keywordText),
          inDescription: description.toLowerCase().includes(keywordText),
          inHeadings: ["h1", "h2", "h3"].some(tag =>
            $(tag).text().toLowerCase().includes(keywordText)
          ),
          inPageContent: pageText.includes(keywordText),
        }
      : null;

    const checks = [
      {
        name: "Page Title",
        passed: title.length > 0 && title.length <= 60,
        detail: title
          ? `Title contains ${title.length} characters.`
          : "Page title is missing.",
      },
      {
        name: "Meta Description",
        passed: description.length >= 50 && description.length <= 160,
        detail: description
          ? `Description contains ${description.length} characters.`
          : "Meta description is missing.",
      },
      {
        name: "H1 Heading",
        passed: headings.h1 === 1,
        detail: `${headings.h1} H1 heading(s) found.`,
      },
      {
        name: "Image Alt Text",
        passed: missingAlt === 0,
        detail: `${missingAlt} image(s) are missing alt text.`,
      },
      {
        name: "Mobile Viewport",
        passed: Boolean(viewport),
        detail: viewport
          ? "Mobile viewport tag found."
          : "Mobile viewport tag is missing.",
      },
      {
        name: "HTTPS Security",
        passed: parsedURL.protocol === "https:",
        detail: parsedURL.protocol === "https:"
          ? "Website uses HTTPS."
          : "Website does not use HTTPS.",
      },
      {
        name: "Canonical URL",
        passed: Boolean(canonical),
        detail: canonical
          ? "Canonical URL found."
          : "Canonical URL is missing.",
      },
    ];

    const score = Math.round(
      (checks.filter(check => check.passed).length / checks.length) * 100
    );

    const recommendations = checks
      .filter(check => !check.passed)
      .map(check => ({
        title: `Improve ${check.name}`,
        detail: check.detail,
      }));

    res.json({
      success: true,
      website: url,
      statusCode: response.status,
      title,
      titleLength: title.length,
      description,
      descriptionLength: description.length,
      headings,
      images: {
        total: images.length,
        missingAlt,
      },
      viewport: Boolean(viewport),
      canonical,
      keywordAnalysis,
      checks,
      score,
      recommendations,
    });

  } catch (error) {
    console.error("SEO analysis error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to analyze this website. It may block automated requests or be unavailable.",
    });
  }
});

module.exports = router;
