import { test, expect, Page } from "@playwright/test";
import {
  SCREEN_WIDTH,
  SCREEN_HEIGHT,
  STATUS_BAR_HEIGHT,
  ISLAND_WIDTH,
  ISLAND_HEIGHT,
  KEYBOARD_HEIGHT,
} from "../src/constants/device";

/**
 * Realism validation: every simulated app must match the real app's
 * device metrics, exact brand colors, system font stack and chrome
 * layout. Screenshots land in test-results/screens/ for eyeballing.
 */

interface SkinSpec {
  id: string;
  dark: boolean;
  headerHeight: number;
  bubbleMeColor?: string; // exact CSS rgb()
  bubbleMeGradient?: boolean; // sent bubble is a gradient (e.g. Instagram)
  bubbleThemColor?: string;
  bubbleFontSize: string;
  fontHead: string; // first family in the computed stack
  returnKeyLabel: string;
}

const SKINS: SkinSpec[] = [
  {
    id: "imessage",
    dark: false,
    headerHeight: STATUS_BAR_HEIGHT + 72,
    bubbleMeColor: "rgb(0, 122, 255)",
    bubbleThemColor: "rgb(233, 233, 235)",
    bubbleFontSize: "17px",
    fontHead: "-apple-system",
    returnKeyLabel: "return",
  },
  {
    id: "whatsapp",
    dark: false,
    headerHeight: STATUS_BAR_HEIGHT + 60,
    bubbleMeColor: "rgb(217, 253, 211)",
    bubbleThemColor: "rgb(255, 255, 255)",
    bubbleFontSize: "16.5px",
    fontHead: "-apple-system",
    returnKeyLabel: "return",
  },
  {
    id: "instagram",
    dark: true,
    headerHeight: STATUS_BAR_HEIGHT + 54,
    bubbleMeGradient: true,
    bubbleThemColor: "rgb(38, 38, 38)",
    bubbleFontSize: "15.5px",
    fontHead: "-apple-system",
    returnKeyLabel: "send",
  },
  {
    id: "messenger",
    dark: false,
    headerHeight: STATUS_BAR_HEIGHT + 52,
    bubbleThemColor: "rgb(240, 240, 240)",
    bubbleFontSize: "16.5px",
    fontHead: "-apple-system",
    returnKeyLabel: "return",
  },
  {
    id: "discord",
    dark: true,
    headerHeight: STATUS_BAR_HEIGHT + 50,
    bubbleFontSize: "15.5px",
    fontHead: '"gg sans"',
    returnKeyLabel: "return",
  },
  {
    id: "tiktok",
    dark: false,
    headerHeight: STATUS_BAR_HEIGHT + 48,
    bubbleMeColor: "rgb(254, 44, 85)",
    bubbleThemColor: "rgb(241, 241, 242)",
    bubbleFontSize: "15px",
    fontHead: "-apple-system",
    returnKeyLabel: "send",
  },
];

// The bundled demo script: 3 sent, 7 received messages
const ME_COUNT = 3;
const THEM_COUNT = 7;

async function openSkin(page: Page, id: string, extra = "") {
  await page.goto(`/?skin=${id}&autorun=1&instant=1${extra}`);
  await page.waitForSelector('[data-testid="device-screen"]');
  // let framer-motion entrance animations settle
  await page.waitForTimeout(900);
}

test.describe("iPhone device chrome", () => {
  test("screen uses real iPhone 15 Pro point grid", async ({ page }) => {
    await openSkin(page, "imessage");
    const screen = page.getByTestId("device-screen");
    const box = (await screen.boundingBox())!;
    expect(Math.round(box.width)).toBe(SCREEN_WIDTH);
    expect(Math.round(box.height)).toBe(SCREEN_HEIGHT);
  });

  test("status bar, Dynamic Island and home indicator match UIKit metrics", async ({
    page,
  }) => {
    await openSkin(page, "imessage");

    const statusBar = page.getByTestId("status-bar");
    expect((await statusBar.boundingBox())!.height).toBe(STATUS_BAR_HEIGHT);

    const island = page.getByTestId("dynamic-island");
    const islandBox = (await island.boundingBox())!;
    expect(Math.round(islandBox.width)).toBe(ISLAND_WIDTH);
    expect(Math.round(islandBox.height)).toBe(ISLAND_HEIGHT);

    // island is horizontally centered on the screen
    const screenBox = (await page.getByTestId("device-screen").boundingBox())!;
    const islandCenter = islandBox.x + islandBox.width / 2;
    const screenCenter = screenBox.x + screenBox.width / 2;
    expect(Math.abs(islandCenter - screenCenter)).toBeLessThan(1);

    const indicator = page.getByTestId("home-indicator");
    const indBox = (await indicator.boundingBox())!;
    expect(Math.round(indBox.width)).toBe(139);
    expect(Math.round(indBox.height)).toBe(5);
  });

  test("status bar clock renders in SF semibold 17", async ({ page }) => {
    await openSkin(page, "imessage");
    const time = page.getByTestId("status-time");
    await expect(time).toHaveText(/^\d{1,2}:\d{2}$/);
    const style = await time.evaluate((el) => {
      const s = getComputedStyle(el);
      return { size: s.fontSize, weight: s.fontWeight, family: s.fontFamily };
    });
    expect(style.size).toBe("17px");
    expect(style.weight).toBe("600");
    expect(style.family).toContain("-apple-system");
  });

  test("status bar content flips to white on dark apps", async ({ page }) => {
    await openSkin(page, "instagram");
    const color = await page
      .getByTestId("status-time")
      .evaluate((el) => getComputedStyle(el).color);
    expect(color).toBe("rgb(255, 255, 255)");

    await openSkin(page, "whatsapp");
    const colorLight = await page
      .getByTestId("status-time")
      .evaluate((el) => getComputedStyle(el).color);
    expect(colorLight).toBe("rgb(0, 0, 0)");
  });
});

for (const skin of SKINS) {
  test.describe(`${skin.id} fidelity`, () => {
    test("renders full transcript with exact brand colors and fonts", async ({
      page,
    }) => {
      await openSkin(page, skin.id);

      const meBubbles = page.getByTestId("bubble-me");
      const themBubbles = page.getByTestId("bubble-them");
      await expect(meBubbles).toHaveCount(ME_COUNT);
      await expect(themBubbles).toHaveCount(THEM_COUNT);

      const meStyle = await meBubbles.first().evaluate((el) => {
        const s = getComputedStyle(el);
        return {
          bg: s.backgroundColor,
          bgImage: s.backgroundImage,
          font: s.fontFamily,
          size: s.fontSize,
        };
      });
      if (skin.bubbleMeColor) expect(meStyle.bg).toBe(skin.bubbleMeColor);
      if (skin.bubbleMeGradient) expect(meStyle.bgImage).toContain("gradient");
      expect(meStyle.font).toContain(skin.fontHead);
      expect(meStyle.size).toBe(skin.bubbleFontSize);

      if (skin.bubbleThemColor) {
        const themBg = await themBubbles
          .first()
          .evaluate((el) => getComputedStyle(el).backgroundColor);
        expect(themBg).toBe(skin.bubbleThemColor);
      }

      // app chrome present at its real height
      const header = page.getByTestId(`${skin.id}-header`);
      const headerBox = (await header.boundingBox())!;
      expect(Math.round(headerBox.height)).toBe(skin.headerHeight);
      expect(headerBox.y).toBeLessThanOrEqual(
        (await page.getByTestId("device-screen").boundingBox())!.y + 1,
      );

      await expect(page.getByTestId(`${skin.id}-input`)).toBeVisible();

      await page
        .getByTestId("device-screen")
        .screenshot({ path: `test-results/screens/${skin.id}.png` });
    });

    test("iOS keyboard slides in with the app-correct return key", async ({
      page,
    }) => {
      await openSkin(page, skin.id, "&kb=1");

      const keyboard = page.getByTestId("ios-keyboard");
      await expect(keyboard).toBeVisible();
      const kbBox = (await keyboard.boundingBox())!;
      expect(Math.round(kbBox.height)).toBe(KEYBOARD_HEIGHT);

      // keyboard hugs the bottom of the screen
      const screenBox = (await page
        .getByTestId("device-screen")
        .boundingBox())!;
      expect(
        Math.abs(kbBox.y + kbBox.height - (screenBox.y + screenBox.height)),
      ).toBeLessThan(2);

      await expect(
        keyboard.getByText(skin.returnKeyLabel, { exact: true }),
      ).toBeVisible();
      await expect(keyboard.getByText("space", { exact: true })).toBeVisible();

      await page
        .getByTestId("device-screen")
        .screenshot({ path: `test-results/screens/${skin.id}-keyboard.png` });
    });
  });
}

test.describe("iMessage details", () => {
  test("bubble tails only on the last message of a group, Delivered receipt below last sent", async ({
    page,
  }) => {
    await openSkin(page, "imessage");

    // "Then where is my birthday gift??" is first of a 2-message group → no tail
    const noTail = page.getByText("Then where is my birthday gift??");
    await expect(noTail).not.toHaveClass(/imsg-tail-them/);

    // "I haven't seen anything..." closes that group → tail
    const tail = page.getByText("I haven't seen anything...");
    await expect(tail).toHaveClass(/imsg-tail-them/);

    await expect(page.getByTestId("imessage-receipt")).toHaveText("Delivered");
  });

  test("bubbles use the 17pt SF body with iOS metrics", async ({ page }) => {
    await openSkin(page, "imessage");
    const metrics = await page
      .getByTestId("bubble-me")
      .first()
      .evaluate((el) => {
        const s = getComputedStyle(el);
        return {
          lineHeight: s.lineHeight,
          radius: s.borderRadius,
          maxWidth: s.maxWidth,
          color: s.color,
        };
      });
    expect(metrics.lineHeight).toBe("22px");
    expect(metrics.radius).toBe("18px");
    expect(metrics.maxWidth).toBe("271px");
    expect(metrics.color).toBe("rgb(255, 255, 255)");
  });
});

test.describe("WhatsApp details", () => {
  test("shows wallpaper, E2E notice and read ticks", async ({ page }) => {
    await openSkin(page, "whatsapp");

    await expect(
      page.getByText("Messages and calls are end-to-end encrypted", {
        exact: false,
      }),
    ).toBeVisible();

    // ticks svg inside every sent bubble
    const tickCount = await page
      .getByTestId("bubble-me")
      .evaluateAll(
        (els) =>
          els.filter((el) => el.querySelectorAll("svg").length > 0).length,
      );
    expect(tickCount).toBe(ME_COUNT);

    // header presence line uses WhatsApp wording
    await expect(page.getByTestId("whatsapp-presence")).toBeVisible();
  });
});

test.describe("screen-recording mode (rec=1)", () => {
  test("matches a real iOS screen capture: square corners, no island, red recording pill", async ({
    page,
  }) => {
    await openSkin(page, "imessage", "&rec=1");

    const screen = page.getByTestId("device-screen");
    const radius = await screen.evaluate(
      (el) => getComputedStyle(el).borderRadius,
    );
    expect(radius).toBe("0px");

    // the sensor housing is physical — it never appears in a capture
    await expect(page.getByTestId("dynamic-island")).toHaveCount(0);

    // iOS wraps the clock in a systemRed capsule while recording; in a light
    // status bar (iMessage) systemRed is #FF3B30, in a dark one it's #FF453A.
    const time = page.getByTestId("status-time");
    const pill = await time.evaluate((el) => {
      const s = getComputedStyle(el);
      return { bg: s.backgroundColor, color: s.color };
    });
    expect(pill.bg).toBe("rgb(255, 59, 48)");
    expect(pill.color).toBe("rgb(255, 255, 255)");

    // capture canvas is the exact 393×852 logical frame
    const box = (await screen.boundingBox())!;
    expect(Math.round(box.width)).toBe(SCREEN_WIDTH);
    expect(Math.round(box.height)).toBe(SCREEN_HEIGHT);
  });

  test("framed mode keeps the island and rounded screen corners", async ({
    page,
  }) => {
    await openSkin(page, "imessage");
    await expect(page.getByTestId("dynamic-island")).toBeVisible();
    const radius = await page
      .getByTestId("device-screen")
      .evaluate((el) => getComputedStyle(el).borderRadius);
    expect(radius).toBe("55px");
  });
});

test.describe("transcript scroll behavior", () => {
  test("stays pinned to the newest message like the real apps", async ({
    page,
  }) => {
    await openSkin(page, "whatsapp", "&rec=1");
    await page.waitForTimeout(700); // let entrance springs and safe-area settle

    const pinned = await page.evaluate(() => {
      const sc = document.querySelector(".no-scrollbar") as HTMLElement;
      return sc.scrollHeight - sc.clientHeight - sc.scrollTop;
    });
    expect(pinned).toBeLessThan(2);
  });
});

test.describe("QuickType bar", () => {
  test("suggests the literal, plain and capitalized forms of the typed word", async ({
    page,
  }) => {
    await openSkin(page, "imessage", "&kb=1");
    // wait until the composer has finished typing the forced text
    await expect(page.getByTestId("imessage-input")).toContainText(
      "Hey, what's up",
      {
        timeout: 10_000,
      },
    );

    const keyboard = page.getByTestId("ios-keyboard");
    await expect(keyboard.getByText('"up"', { exact: true })).toBeVisible();
    await expect(keyboard.getByText("up", { exact: true })).toBeVisible();
    await expect(keyboard.getByText("Up", { exact: true })).toBeVisible();
  });
});

test.describe("typing behavior (they=1)", () => {
  test("iMessage shows the three-dot bubble and keeps the Delivered receipt", async ({
    page,
  }) => {
    await openSkin(page, "imessage", "&they=1");
    // typing dots animate inside a received-style bubble
    const dots = page.locator(".imsg-typing-dot");
    await expect(dots).toHaveCount(3);
    // receipts persist while the contact types, like the real app
    await expect(page.getByTestId("imessage-receipt")).toHaveText("Delivered");
  });

  test("WhatsApp signals typing in the header presence line, not the transcript", async ({
    page,
  }) => {
    await openSkin(page, "whatsapp", "&they=1");
    await expect(page.getByTestId("whatsapp-presence")).toHaveText("typing…");
    await expect(page.locator(".imsg-typing-dot")).toHaveCount(0);
  });

  test("Instagram shows Typing… in the header and dots in the thread", async ({
    page,
  }) => {
    await openSkin(page, "instagram", "&they=1");
    await expect(page.getByTestId("instagram-header")).toContainText("Typing…");
    await expect(page.locator(".imsg-typing-dot")).toHaveCount(3);
  });
});
