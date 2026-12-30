// Import delle librerie e dei componenti necessari da React e Redux
import { useNavigate } from 'react-router-dom'; // Importa l'hook useNavigate per la navigazione
import { useDispatch, useSelector } from 'react-redux'; // Importa gli hook useDispatch e useSelector da React Redux
import { setSearch, selectSearch, clearDescriptionResults } from '../redux/slice'; // Importa gli action creators e i selettori dalla slice Redux
import './Navbar.css'; // Import dello stile CSS per la componente Navbar

// Definizione e esportazione della componente Navbar
export default function Navbar() {
  // Dichiarazione delle variabili con gli hook useSelector e useDispatch
  const navigate = useNavigate(); // Ottiene la funzione di navigazione
  const dispatch = useDispatch(); // Ottiene la funzione di dispatch Redux
  const search = useSelector(selectSearch); // Ottiene il termine di ricerca dallo stato Redux

  // Funzione per gestire il cambio del valore nella barra di ricerca
  function handleChange(event) {
    dispatch(setSearch(event.target.value)); // Imposta il termine di ricerca nello stato Redux
  }

  // Va alla pagina dei risultati, che esegue la ricerca
  function handleClick() {
    if (search.trim() !== '') {
      navigate(`/results/${encodeURIComponent(search.trim())}`);
    }
  }

  // Funzione per tornare alla pagina precedente e pulire i risultati della descrizione
  function goBack() {
    dispatch(clearDescriptionResults()); // Pulisce i risultati della descrizione dalla memoria Redux
    navigate(-1); // Naviga alla pagina precedente
  }

  // Ritorna il markup della componente Navbar
  return (
    <nav className='navbar'>
      {/* Pulsante per tornare alla pagina precedente */}
      <button className='button_navbar' onClick={goBack}>
        <span> ◀ Go Back</span>
      </button>

      {/* Casella di ricerca */}
      <div className='search_bar_box_navbar'>
        {/* Input per la ricerca */}
        <input
          className='search_bar_navbar'
          name='search_recipe'
          type='text'
          placeholder='Search...'
          value={search}
          onChange={handleChange} // Gestisce il cambio del valore nella barra di ricerca
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              handleClick(); // Se viene premuto il tasto "Enter", esegui la ricerca
            }
          }}
        />
        {/* Pulsante per avviare la ricerca */}
        <button className='search_button_navbar' onClick={handleClick}>
          🔎
        </button>
      </div>

      {/* Pulsante per tornare alla homepage */}
      <div>
        <button className='button_navbar' onClick={() => navigate('/')}>
          <span>Home</span>
        </button>
        {/* Pulsante per visualizzare ricette casuali */}
        {/* <button className='button_random_recipes' onClick={randomRecipes}>Random Recipe</button> */}
      </div>
    </nav>
  );
}
