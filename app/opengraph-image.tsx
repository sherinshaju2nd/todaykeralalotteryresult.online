import { renderShareImage } from "@/lib/brandImage";
import { site } from "@/lib/site";

export const alt = site.name;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const OpengraphImage = () => renderShareImage();

export default OpengraphImage;
