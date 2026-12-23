import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [list, setList] = useState([]);

  useEffect(() => {
    fetch('/api/data')
      .then((res) => res.json())
      .then((data) => setList(data));
  }, []);

  return (
    <section id="center">
      <form action="/api/data" method="POST">
        <input name="name" placeholder="Name" required /><br />
        <input name="city" placeholder="City" required /><br />
        <input name="age" placeholder="Age" required /><br />
        <input name="occupation" placeholder="Occupation" required /><br />
        <button type="submit">Submit</button>
      </form>

      <hr />
      <button onClick={() => window.location.reload()}>Refresh</button>

      <ul>
        {list.map((item, i) => (
          <li key={i}>
            {item.name} — {item.city}, {item.age}, {item.occupation}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default App;