import { QuartzComponent, QuartzComponentConstructor } from "./types"
// @ts-ignore
import script from "./scripts/bookturn.inline"
import style from "./styles/bookturn.scss"

const BookTurn: QuartzComponent = () => null
BookTurn.afterDOMLoaded = script
BookTurn.css = style
export default (() => BookTurn) satisfies QuartzComponentConstructor
