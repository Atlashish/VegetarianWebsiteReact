// Import delle librerie e dei componenti necessari da React e Redux
import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { selectSelectedParam, selectResultsArray, setDescriptionId, selectApiKey, setSearch, setResultsArray } from '../redux/slice';
import { useNavigate, useParams } from 'react-router-dom';
import Card from '../components/Card';
import Navbar from '../components/Navbar';
import axios from 'axios';
import './Results.css'; // Import dello stile CSS per la componente Results

const PAGE_SIZE = 40; // Numero di ricette chieste a ogni richiesta

// Chiede al server Spoonacular una pagina di risultati
async function fetchRecipes({ apiKey, selectedParam, search, offset }) {
  const response = await axios.get('https://api.spoonacular.com/recipes/complexSearch', {
    params: { apiKey, diet: 'vegetarian', [selectedParam]: search, number: PAGE_SIZE, offset },
  });
  return response.data;
}

// Definizione e esportazione della componente Results
export default function Results() {
  // Estrazione dei dati dallo stato Redux utilizzando gli hook useSelector
  const results = useSelector(selectResultsArray);
  const selectedParam = useSelector(selectSelectedParam);
  const apiKey = useSelector(selectApiKey);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { search } = useParams(); // Termine di ricerca preso dall'URL
  const [totalResults, setTotalResults] = useState(0); // Quante ricette esistono in tutto per questa ricerca
  const [loading, setLoading] = useState(true);

  // Esegue la ricerca all'avvio e ogni volta che cambia il termine nell'URL
  useEffect(() => {
    let ignore = false; // Evita che una risposta lenta sovrascriva una ricerca più recente
    dispatch(setSearch(search));
    dispatch(setResultsArray([]));
    setLoading(true);

    fetchRecipes({ apiKey, selectedParam, search, offset: 0 })
      .then((data) => {
        if (ignore) return;
        dispatch(setResultsArray(data.results));
        setTotalResults(data.totalResults);
      })
      .catch((error) => console.error('Error fetching initial results:', error.message)) // Gestione degli errori di richiesta
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => { ignore = true; };
  }, [apiKey, dispatch, search, selectedParam]); // Dipendenze per l'effetto collaterale

  // Funzione per gestire il click su un risultato e navigare alla pagina di descrizione
  async function handleClick(id) {
    dispatch(setDescriptionId(id)); // Imposta l'ID del piatto nella memoria Redux
    navigate(`/description/${encodeURIComponent(id)}`); // Naviga alla pagina di descrizione
  }

  // Funzione per ottenere ulteriori risultati della stessa ricerca
  async function newResults() {
    setLoading(true);
    try {
      const data = await fetchRecipes({ apiKey, selectedParam, search, offset: results.length });
      dispatch(setResultsArray([...results, ...data.results])); // Aggiungi i nuovi risultati agli esistenti
    } catch (error) {
      console.error('Error fetching additional results:', error.message); // Gestione degli errori di richiesta
    } finally {
      setLoading(false);
    }
  }

  // Ritorna il markup della componente Results
  return (
    <div>
      <Navbar /> {/* Renderizza il componente Navbar */}
      <div className='results_container'> {/* Contenitore dei risultati */}
        {results && results.length > 0 ? ( // Verifica se ci sono risultati 
          // Mappa dei risultati e renderizza i componenti Card corrispondenti
          results.map((result) => (
            <div
              style={{ cursor: 'pointer' }}
              onClick={() => handleClick(result.id)} // Gestisce il click su un risultato
              key={result.id}
            >
              <Card
                title={result.title}
                image={result.image}
                alt={result.title}
              />
            </div>
          ))
        ) : (
          // Messaggio in caso di assenza di risultati
          <p>{loading ? 'Loading...' : 'No results found'}</p>
        )}
      </div>
      <div className='load_more'> {/* Bottone per caricare ulteriori risultati */}
        {results.length > 0 && results.length < totalResults && <button onClick={newResults} disabled={loading}>Load More</button>}
      </div>
    </div>
  );
}