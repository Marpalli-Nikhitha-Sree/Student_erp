import React from 'react';
import { Link } from 'react-router-dom';

const photos = [
  'https://cbit.edu.in/wp-content/uploads/2023/06/CBIT-slide.jpg',
  'https://hellohyderabad.org/wp-content/uploads/2024/02/Untitled-design-2024-02-05T114634.673.jpg',
  'https://www.library.cbit.ac.in/images/LibraryBuilding-new.jpg'
];

export default function Landing(){
  return (
    <div>
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
        <div className="container">
          <a className="navbar-brand" href="#">Student ERP</a>
          <div className="collapse navbar-collapse">
            <ul className="navbar-nav ms-auto">
              <li className="nav-item"><Link className="nav-link" to="/login/admin">Admin Login</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/login/faculty">Faculty Login</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/login/student">Student Login</Link></li>
            </ul>
          </div>
        </div>
      </nav>

      <div id="carouselExampleIndicators" className="carousel slide" data-bs-ride="carousel">
        <div className="carousel-indicators">
          {photos.map((_,i)=> (
            <button key={i} type="button" data-bs-target="#carouselExampleIndicators" data-bs-slide-to={i} className={i===0? 'active':''} aria-current={i===0}/>
          ))}
        </div>
        <div className="carousel-inner">
          {photos.map((p,i)=> (
            <div key={i} className={`carousel-item ${i===0? 'active':''}`}>
              <img src={p} className="d-block w-100" alt={`slide-${i}`} />
            </div>
          ))}
        </div>
        <button className="carousel-control-prev" type="button" data-bs-target="#carouselExampleIndicators" data-bs-slide="prev">
          <span className="carousel-control-prev-icon" aria-hidden="true"></span>
          <span className="visually-hidden">Previous</span>
        </button>
        <button className="carousel-control-next" type="button" data-bs-target="#carouselExampleIndicators" data-bs-slide="next">
          <span className="carousel-control-next-icon" aria-hidden="true"></span>
          <span className="visually-hidden">Next</span>
        </button>
      </div>

      <div className="container mt-4">
        <h3>Welcome to CBIT College Student ERP</h3>
      </div>
    </div>
  );
}
