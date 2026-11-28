
import '../styles/Header.css'

function Header() {
  return (
    <header className="header">

      <a href="#home" className="logo" aria-label="OWNPACE home">OWNPACE.</a>

      <nav>
        <a href="#home">HOME</a>
        <a href="#shop">SHOP</a>
        <a href="#about">ABOUT</a>
      </nav>

      <div className="header-icons">
        <a href="#inventory">INVENTORY</a>
      </div>

    </header>
  )
}

export default Header
