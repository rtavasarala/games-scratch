import WebKit

let exactModule: ExactModule.Type = ArcadeModule.self

final class ArcadeModule: ExactModule {
    override class var views: [String: ExactNativeFactory] {
        ["game-surface": ExactNativeFactory(for: ArcadeModule.self) { _, props, events in
            let surface = GameSurface(events: events)
            try surface.setProps(props)
            return surface
        }]
    }
}

#if os(macOS)
private final class GameWebView: WKWebView {
    override func viewDidMoveToWindow() {
        super.viewDidMoveToWindow()
        window?.makeFirstResponder(self)
    }
}
#else
private typealias GameWebView = WKWebView
#endif

final class GameSurface: ExactNativeInstance {
    private let web: GameWebView = {
        let configuration = WKWebViewConfiguration()
        // A held drag should control the game, not select the canvas.
        configuration.preferences.isTextInteractionEnabled = false
        return GameWebView(frame: .zero, configuration: configuration)
    }()
    private var loaded: URL?

    override var view: ExactNativeView { web }

    override func setProps(_ props: [String: String]) throws {
        guard let slug = props["game"],
              ["noodleball", "peel-job", "crankyard"].contains(slug),
              let url = Bundle.main.url(forResource: "index", withExtension: "html",
                                        subdirectory: "assets/\(slug)") else {
            throw CocoaError(.fileNoSuchFile)
        }
        guard loaded != url else { return }
        loaded = url
        #if os(iOS)
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.bounces = false
        #endif
        web.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
    }

    override func destroy() {
        web.stopLoading()
    }
}
