// Renders PR Board's app icons: a white "PR" in General Sans Bold on marker red (#C8261B).
// Usage (from the repo root): swift scripts/render-icons.swift assets/fonts/GeneralSans-Bold.otf assets
import AppKit
import CoreText
import ImageIO
import UniformTypeIdentifiers

let args = CommandLine.arguments
let fontURL = URL(fileURLWithPath: args[1])
let assets = URL(fileURLWithPath: args[2])

guard let provider = CGDataProvider(url: fontURL as CFURL), let cgFont = CGFont(provider) else {
  fatalError("Can't load font")
}

let red = CGColor(srgbRed: 0xC8 / 255, green: 0x26 / 255, blue: 0x1B / 255, alpha: 1)
let white = CGColor(srgbRed: 0xFB / 255, green: 0xFB / 255, blue: 0xF8 / 255, alpha: 1)

/// A line of "PR" whose glyphs are `textWidth` wide, and its glyph bounds.
func prLine(textWidth: CGFloat, color: CGColor) -> (CTLine, CGRect) {
  func make(_ size: CGFloat) -> CTLine {
    let font = CTFontCreateWithGraphicsFont(cgFont, size, nil, nil)
    let attrs: [NSAttributedString.Key: Any] = [
      .font: font, .foregroundColor: color, .kern: -0.02 * size,
    ]
    return CTLineCreateWithAttributedString(NSAttributedString(string: "PR", attributes: attrs))
  }
  let probe = make(100)
  let probeWidth = CTLineGetBoundsWithOptions(probe, .useGlyphPathBounds).width
  let line = make(100 * textWidth / probeWidth)
  return (line, CTLineGetBoundsWithOptions(line, .useGlyphPathBounds))
}

/// Draws a square PNG: optional background, "PR" centred on its glyph bounds.
func render(_ name: String, size: Int, background: CGColor?, textWidth: CGFloat?, opaque: Bool) {
  let space = CGColorSpace(name: CGColorSpace.sRGB)!
  let alpha = opaque ? CGImageAlphaInfo.noneSkipLast : CGImageAlphaInfo.premultipliedLast
  let ctx = CGContext(
    data: nil, width: size, height: size, bitsPerComponent: 8, bytesPerRow: 0,
    space: space, bitmapInfo: alpha.rawValue)!
  let s = CGFloat(size)
  if let background {
    ctx.setFillColor(background)
    ctx.fill(CGRect(x: 0, y: 0, width: s, height: s))
  }
  if let textWidth {
    let (line, bounds) = prLine(textWidth: textWidth, color: white)
    ctx.textPosition = CGPoint(x: (s - bounds.width) / 2 - bounds.minX, y: (s - bounds.height) / 2 - bounds.minY)
    CTLineDraw(line, ctx)
  }
  let url = assets.appendingPathComponent(name)
  let dest = CGImageDestinationCreateWithURL(url as CFURL, UTType.png.identifier as CFString, 1, nil)!
  CGImageDestinationAddImage(dest, ctx.makeImage()!, nil)
  CGImageDestinationFinalize(dest)
  print("wrote \(name) \(size)×\(size)")
}

// iOS: full bleed; iOS applies its own corner mask. "PR" is half the icon wide, as on the sticker.
render("icon.png", size: 1024, background: red, textWidth: 512, opaque: true)

// Android adaptive icon: 108 dp layers of which ~72 dp show, so the letters are scaled into
// that visible two-thirds (and stay inside the 66 dp safe zone).
let visible: CGFloat = 72.0 / 108.0
render("android-icon-background.png", size: 512, background: red, textWidth: nil, opaque: false)
render("android-icon-foreground.png", size: 512, background: nil, textWidth: 0.5 * visible * 512, opaque: false)
render("android-icon-monochrome.png", size: 432, background: nil, textWidth: 0.5 * visible * 432, opaque: false)
