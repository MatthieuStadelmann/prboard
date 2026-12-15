// Renders PR Board's app icons: a white "PR" in ABC Areal Medium, set bottom-left like a
// type specimen, on marker red (#C8261B). Icon "B" on the canvas "PR Board — A little more
// nerdy", drawn at 180 px there; every measure below is that drawing's, scaled.
// Usage (from the repo root; Areal isn't in git, see the README):
//   swift scripts/render-icons.swift assets/fonts/ABCAreal-Medium.ttf assets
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
let white = CGColor(srgbRed: 1, green: 1, blue: 1, alpha: 1)

// The canvas drawing, in its 180 px: 116 px type, 0.72 line height, −5 px tracking, the
// line box 12 px from the left edge and 14 px from the bottom.
let design: CGFloat = 180
let fontSize: CGFloat = 116
let lineHeight: CGFloat = 0.72
let tracking: CGFloat = -5
let marginLeft: CGFloat = 12
let marginBottom: CGFloat = 14

/// Draws "PR" as the canvas does, in a square `side` wide whose bottom-left corner is
/// `origin` (CSS line box: the baseline sits half the leftover leading above the descent).
func drawPR(in ctx: CGContext, origin: CGPoint, side: CGFloat, color: CGColor) {
  let scale = side / design
  let size = fontSize * scale
  let font = CTFontCreateWithGraphicsFont(cgFont, size, nil, nil)
  let attrs: [NSAttributedString.Key: Any] = [
    .font: font, .foregroundColor: color, .kern: tracking * scale,
  ]
  let line = CTLineCreateWithAttributedString(NSAttributedString(string: "PR", attributes: attrs))
  let ascent = CTFontGetAscent(font)
  let descent = CTFontGetDescent(font)
  let halfLeading = (lineHeight * size - (ascent + descent)) / 2
  let baseline = marginBottom * scale + halfLeading + descent
  ctx.textPosition = CGPoint(x: origin.x + marginLeft * scale, y: origin.y + baseline)
  CTLineDraw(line, ctx)
}

/// Writes a square PNG: an optional background, and "PR" in a square `artSide` wide,
/// centred on the image.
func render(_ name: String, size: Int, background: CGColor?, artSide: CGFloat?, opaque: Bool) {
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
  if let artSide {
    let inset = (s - artSide) / 2
    drawPR(in: ctx, origin: CGPoint(x: inset, y: inset), side: artSide, color: white)
  }
  let url = assets.appendingPathComponent(name)
  let dest = CGImageDestinationCreateWithURL(url as CFURL, UTType.png.identifier as CFString, 1, nil)!
  CGImageDestinationAddImage(dest, ctx.makeImage()!, nil)
  CGImageDestinationFinalize(dest)
  print("wrote \(name) \(size)×\(size)")
}

// iOS: full bleed, the drawing fills the icon; iOS applies its own corner mask.
render("icon.png", size: 1024, background: red, artSide: 1024, opaque: true)

// Android adaptive icon: 108 dp layers, masked to any shape (often a circle) inside the
// 66 dp safe zone. A bottom-left corner would be cut by a round mask, so the drawing is
// scaled into the square that fits in that circle (66 / √2 ≈ 46.7 dp), centred.
let safeSquare: CGFloat = (66.0 / 2.0.squareRoot()) / 108.0
render("android-icon-background.png", size: 512, background: red, artSide: nil, opaque: false)
render("android-icon-foreground.png", size: 512, background: nil, artSide: safeSquare * 512, opaque: false)
render("android-icon-monochrome.png", size: 432, background: nil, artSide: safeSquare * 432, opaque: false)
