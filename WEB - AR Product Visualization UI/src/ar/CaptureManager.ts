export class CaptureManager {
  /**
   * Captures high-res snapshot from WebGL canvas
   */
  public static captureCanvas(canvas: HTMLCanvasElement): string {
    return canvas.toDataURL("image/png");
  }

  /**
   * Creates composite snapshot with WebAR watermark overlay
   */
  public static async captureWithWatermark(canvas: HTMLCanvasElement, watermarkText = "WebAR Visualizer"): Promise<string> {
    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    const ctx = tempCanvas.getContext("2d");

    if (!ctx) return this.captureCanvas(canvas);

    // Draw main WebGL scene
    ctx.drawImage(canvas, 0, 0);

    // Draw bottom right watermark
    ctx.font = "bold 16px sans-serif";
    ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
    ctx.textAlign = "right";
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 4;
    ctx.fillText(watermarkText, tempCanvas.width - 24, tempCanvas.height - 24);

    return tempCanvas.toDataURL("image/png");
  }
}
