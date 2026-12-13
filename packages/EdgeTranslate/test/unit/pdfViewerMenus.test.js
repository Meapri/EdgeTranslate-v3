import {
    dismissMenus,
    isDismissibleMenu,
    isPdfFindBar,
} from "../../web/et-viewer-menus.js";

// jsdom may not provide CSS.escape; the helper relies on it whenever a menu has
// an id. Polyfill defensively so the tests exercise the real code path.
beforeAll(() => {
    if (!globalThis.CSS) {
        globalThis.CSS = {};
    }
    if (!globalThis.CSS.escape) {
        globalThis.CSS.escape = (value) =>
            String(value).replace(/[^a-zA-Z0-9_-]/g, (char) => `\\${char}`);
    }
});

function setupDom() {
    document.body.innerHTML = `
      <button id="viewFindButton" aria-controls="findbar" aria-expanded="true"></button>
      <div id="findbar" class="doorHanger toolbarHorizontalGroup"></div>

      <button id="etThemeToggle" aria-controls="etThemeMenu" aria-expanded="false"></button>
      <div id="etThemeMenu" class="doorHangerRight menu"></div>

      <button id="signatureButton" aria-controls="addSignatureDoorHanger" aria-expanded="true"></button>
      <div id="addSignatureDoorHanger" class="doorHanger"></div>

      <button id="hiddenMenuButton" aria-controls="hiddenMenu" aria-expanded="true"></button>
      <div id="hiddenMenu" class="doorHanger hidden"></div>
    `;
}

describe("PDF viewer menu dismissal", () => {
    it("leaves the PDF find bar untouched when dismissing menus", () => {
        setupDom();
        dismissMenus();

        const findbar = document.getElementById("findbar");
        expect(findbar.classList.contains("hidden")).toBe(false);
        expect(
            document.getElementById("viewFindButton").getAttribute("aria-expanded")
        ).toBe("true");
    });

    it("hides other open door hangers and resets their controllers", () => {
        setupDom();
        dismissMenus();

        expect(
            document.getElementById("addSignatureDoorHanger").classList.contains("hidden")
        ).toBe(true);
        expect(
            document.getElementById("signatureButton").getAttribute("aria-expanded")
        ).toBe("false");
    });

    it("does not hide an element passed as except", () => {
        setupDom();
        const themeMenu = document.getElementById("etThemeMenu");
        dismissMenus({ except: themeMenu });

        expect(themeMenu.classList.contains("hidden")).toBe(false);
        expect(
            document.getElementById("findbar").classList.contains("hidden")
        ).toBe(false);
    });

    it("theme-menu style (skipHidden: false) re-processes hidden menus but still skips the find bar", () => {
        setupDom();
        const themeMenu = document.getElementById("etThemeMenu");
        dismissMenus({ except: themeMenu, skipHidden: false });

        // The find bar is never dismissed, whichever caller is involved.
        expect(
            document.getElementById("findbar").classList.contains("hidden")
        ).toBe(false);
        expect(
            document.getElementById("viewFindButton").getAttribute("aria-expanded")
        ).toBe("true");

        // skipHidden: false still re-processes already-hidden menus.
        expect(
            document.getElementById("hiddenMenuButton").getAttribute("aria-expanded")
        ).toBe("false");
    });

    it("identifies dismissible menu elements", () => {
        setupDom();
        expect(isDismissibleMenu(document.getElementById("findbar"))).toBe(true);
        expect(isDismissibleMenu(document.getElementById("etThemeMenu"))).toBe(true);
        expect(isDismissibleMenu(document.body)).toBe(false);
    });

    it("identifies the PDF find bar by id", () => {
        setupDom();
        expect(isPdfFindBar(document.getElementById("findbar"))).toBe(true);
        expect(isPdfFindBar(document.getElementById("etThemeMenu"))).toBe(false);
    });
});
