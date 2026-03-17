/*para buscar un estudiante o un curso debemos colocar todo el nombre del curso o del estudiante. y nos va retornar el curso que 
ingresamos o el curso al que el estudiante ingresado pertenece */


class Estudiante {
  constructor(nombre, edad, nota) {
    this.nombre = nombre;
    this.edad = edad;
    this.nota = nota;
  }

  presentarse() {
    return `${this.nombre} (${this.edad} años) - Nota: ${this.nota} <button type="button" class="editar-estudiante">Editar estudiante</button> <button type="button" class="borrar-estudiante">Borrar estudiante</button>`;
  }
}


class Curso {
  constructor(nombre, profesor) {
    this.nombre = nombre;
    this.profesor = profesor;
    this.estudiantes = [];
  }

  agregarEstudiante(estudiante) {
    this.estudiantes.push(estudiante);
  }

  listarEstudiantes() {
    return this.estudiantes.map(est => est.presentarse()).join('<br>');
  }

  obtenerPromedio() {
    let totalNotas = this.estudiantes.reduce((total, est) => total + est.nota, 0);
    return (this.estudiantes.length > 0) ? (totalNotas / this.estudiantes.length).toFixed(2) : 'N/A';
  }

  ordenarEstudiantesPorNota() {
    this.estudiantes.sort((a, b) => b.nota - a.nota);
  }

}


let cursos = [];

// DOM 
const formCurso = document.getElementById('form-curso');
const formEstudiante = document.getElementById('form-estudiante');
const cursoEstudianteSelect = document.getElementById('curso-estudiante');
const listaCursos = document.getElementById('lista-cursos');


function cargarCursos() {
  const cursosGuardados = JSON.parse(localStorage.getItem('cursos'));
  if (cursosGuardados) {
    cursos = cursosGuardados.map(cursoData => {
      const curso = new Curso(cursoData.nombre, cursoData.profesor);
      curso.estudiantes = cursoData.estudiantes.map(estData => new Estudiante(estData.nombre, estData.edad, estData.nota));
      return curso;
    });
  }
}


function guardarCursos() {
  localStorage.setItem('cursos', JSON.stringify(cursos));
}


formCurso.addEventListener('submit', (e) => {
  e.preventDefault();


  const nombreCurso = document.getElementById('nombre-curso').value;
  const profesorCurso = document.getElementById('profesor-curso').value;

  if (isNaN(nombreCurso) && isNaN(profesorCurso)) {
    const nuevoCurso = new Curso(nombreCurso, profesorCurso);
    cursos.push(nuevoCurso);
    
    const alertaExistente = document.querySelector('.alert-danger');
    if (alertaExistente) {
        alertaExistente.remove();
    }
    
    
    formCurso.reset();

    
    guardarCursos();

    
    actualizarCursosSelect();

    
    mostrarCursos();
  } else {
    delete nombreCurso;
    delete profesorCurso;

    const alertaExistente = document.querySelector('.alert-danger');
    if (alertaExistente) {
        alertaExistente.remove();
    }

    let alertBoostrap = `<div class="alert alert-danger" role="alert">
        Error: El Nombre y el Apellido no pueden ser numeros 
        </div>`
    formCurso.insertAdjacentHTML('afterend', alertBoostrap)
    formCurso.reset();
  }
});


formEstudiante.addEventListener('submit', (e) => {
  e.preventDefault();

  
  const nombreEstudiante = document.getElementById('nombre-estudiante').value;
  const edadEstudiante = parseInt(document.getElementById('edad-estudiante').value);
  const notaEstudiante = parseFloat(document.getElementById('nota-estudiante').value);
  const cursoIndex = cursoEstudianteSelect.value;

 
  if (isNaN(nombreEstudiante) && !isNaN(edadEstudiante) && !isNaN(notaEstudiante)) {
    if (notaEstudiante <= 10 && notaEstudiante >= 0) {

      const alertaExistente = document.querySelector('.alert-danger');
      if (alertaExistente) {
          alertaExistente.remove();
      }

      const nuevoEstudiante = new Estudiante(nombreEstudiante, edadEstudiante, notaEstudiante);

      
      cursos[cursoIndex].agregarEstudiante(nuevoEstudiante);

      
      formEstudiante.reset();

      
      guardarCursos();

      
      mostrarCursos();
    } else {
      const alertaExistente = document.querySelector('.alert-danger');
      if (alertaExistente) {
          alertaExistente.remove();
      }

      let alertBoostrap = `<div class="alert alert-danger" role="alert">
        Error: ingrese una nota entre 0 y 10.
        </div>`;
        formEstudiante.insertAdjacentHTML('afterend', alertBoostrap)
    }
  } else {
    delete nombreEstudiante;
    delete edadEstudiante;
    delete notaEstudiante;

    const alertaExistente = document.querySelector('.alert-danger');
    if (alertaExistente) {
        alertaExistente.remove();
    }

    let alertBoostrap = `<div class="alert alert-danger" role="alert">
        Error: Los datos ingresados no son validos.
        </div>`;
    
    formEstudiante.insertAdjacentHTML('afterend', alertBoostrap)
  }
});


function actualizarCursosSelect() {
  cursoEstudianteSelect.innerHTML = '';
  cursos.forEach((curso, index) => {
    let option = document.createElement('option');
    option.value = index;
    option.textContent = curso.nombre;
    cursoEstudianteSelect.appendChild(option);
  });
}


function mostrarCursos() {
  listaCursos.innerHTML = '';
  cursos.forEach((curso, index) => {
    let cursoDiv = document.createElement('div');
    cursoDiv.classList.add('curso');
    
    let cantidadEstudiantes = curso.estudiantes.length;

    cursoDiv.innerHTML = `
      <h3>Curso: ${curso.nombre} (Profesor: ${curso.profesor})</h3>
      <p><strong>Promedio:</strong> ${curso.obtenerPromedio()}</p>
      <div class="estudiantes">
        <strong>Estudiantes:</strong><br>
        ${curso.listarEstudiantes() || 'No hay estudiantes en este curso.'}
        <p>el numero total de estudiantes es ${cantidadEstudiantes}</p>
      </div>
      <button type="button" class="ordenar-estudiantes" data-index="${index}">Ordenar por notas</button>
      <button type="button" class="editar-curso" data-index="${index}">Editar Curso</button>
      <button type="button" class="borrar-curso" data-index="${index}">Borrar Curso</button>
    `;

    listaCursos.appendChild(cursoDiv);

    
    cursoDiv.querySelector('.ordenar-estudiantes').addEventListener('click', (e) => {
      let cursoIndex = e.target.getAttribute('data-index');
      cursos[cursoIndex].ordenarEstudiantesPorNota();
      mostrarCursos();
    });

    
    cursoDiv.querySelector('.editar-curso').addEventListener('click', (e) => {
      editarCurso(index);
      window.scrollTo({
        top: document.documentElement.scrollHeight,  
        behavior: 'smooth' 
      });
    });

    
    cursoDiv.querySelector('.borrar-curso').addEventListener('click', (e) => {
      let cursoIndex = e.target.getAttribute('data-index');
      cursos.splice(cursoIndex, 1);
      guardarCursos();
      mostrarCursos();
      location.reload();
    });

    
    const botonesEditarEstudiante = cursoDiv.querySelectorAll('.editar-estudiante');
    botonesEditarEstudiante.forEach((boton, estIndex) => {
      boton.addEventListener('click', () => {
        editarEstudiante(index, estIndex);
      window.scrollTo({
          top: document.documentElement.scrollHeight,  
          behavior: 'smooth' 
      });
        
      });
    });

    
    const botonesBorrarEstudiante = cursoDiv.querySelectorAll('.borrar-estudiante');
    botonesBorrarEstudiante.forEach((boton, estIndex) => {
      boton.addEventListener('click', () => {
        cursos[index].estudiantes.splice(estIndex, 1);  
        guardarCursos(); 
        mostrarCursos();  
      });
    });
  });
}


function editarCurso(cursoIndex) {
  let curso = cursos[cursoIndex];

  let etiquetaBody = document.getElementsByTagName('body')[0];
  let formEditarCurso = document.createElement('form');
  formEditarCurso.id = 'form-editar-curso';

  
  formEditarCurso.innerHTML = `
      <input id="input-edit-nombre-curso" placeholder="Nuevo nombre del curso" value="${curso.nombre}">
      <input id="input-edit-profesor" placeholder="Nuevo nombre del profesor" value="${curso.profesor}">
      <button type="submit">Confirmar edición</button>
  `;
  
  
  etiquetaBody.insertAdjacentElement('beforeend', formEditarCurso);

  
  formEditarCurso.addEventListener('submit', (e) => {
    e.preventDefault();
    
    
     let nuevoNombre = document.getElementById('input-edit-nombre-curso').value || curso.nombre;
     let nuevoProfesor = document.getElementById('input-edit-profesor').value || curso.profesor;

    if(isNaN(nuevoNombre) && isNaN(nuevoProfesor)){
      const alertaExistente = document.querySelector('.alert-danger');
      if (alertaExistente) {
          alertaExistente.remove();
      }
      curso.nombre = nuevoNombre
      curso.profesor = nuevoProfesor
    }else{
      delete nuevoNombre
      delete nuevoProfesor

      const alertaExistente = document.querySelector('.alert-danger');
      if (alertaExistente) {
          alertaExistente.remove();
      }
  
      let alertBoostrap = `<div class="alert alert-danger" role="alert">
          Error: El Curso y el Profesor no pueden ser numeros 
          </div>`
      listaCursos.insertAdjacentHTML('afterend', alertBoostrap)
      
    }

    
    formEditarCurso.remove();
    
    guardarCursos(); 
    mostrarCursos(); 

    document.getElementById("listado-cursos").scrollIntoView({
      behavior: 'smooth',  
      block: 'start'       
    });
  });
}


function editarEstudiante(cursoIndex, estIndex) {
  let estudiante = cursos[cursoIndex].estudiantes[estIndex];

  let etiquetaBody = document.getElementsByTagName('body')[0];
  let formEditarEstu = document.createElement('form');
  formEditarEstu.id = 'form-editar-estu';
  etiquetaBody.appendChild(formEditarEstu);

  formEditarEstu.innerHTML = `<input id="input-edit-estudiante" placeholder="Nuevo nombre del estudiante" value="${estudiante.nombre}">
      <input id="input-edit-edad" placeholder="Nueva edad del estudiante" value="${estudiante.edad}">
      <input id="input-edit-nota" placeholder="Nueva nota del estudiante" value="${estudiante.nota}">
      <button type="submit">Confirmar edición</button>`;
  

  formEditarEstu.addEventListener('submit', (e) => {
     e.preventDefault();
     let nuevoNombre = document.getElementById('input-edit-estudiante').value || estudiante.nombre;
     let nuevaEdad = parseInt(document.getElementById('input-edit-edad').value) || estudiante.edad;
     let nuevaNota = parseFloat(document.getElementById('input-edit-nota').value) || estudiante.nota;

    if(isNaN(nuevoNombre) && !isNaN(nuevaEdad) && !isNaN(nuevaNota)){
      if (nuevaNota <= 10 && nuevaNota >= 0){
      
      const alertaExistente = document.querySelector('.alert-danger');
      if (alertaExistente) {
          alertaExistente.remove();
      }
      estudiante.nombre = nuevoNombre
      estudiante.edad = nuevaEdad
      estudiante.nota = nuevaNota

      formEditarEstu.remove();
      guardarCursos(); 
      mostrarCursos();

      document.getElementById("listado-cursos").scrollIntoView({
        behavior: 'smooth',  
        block: 'start'       
      });

      }else{
        const alertaExistente = document.querySelector('.alert-danger');
        if (alertaExistente) {
          alertaExistente.remove();
      }
      let alertBoostrap = `<div class="alert alert-danger" role="alert">
      Error: Ingrese una nota entre 0 y 10 
      </div>`
      listaCursos.insertAdjacentHTML('afterend', alertBoostrap)
      }
      formEditarEstu.remove();
    }else{
      const alertaExistente = document.querySelector('.alert-danger');
      if (alertaExistente) {
          alertaExistente.remove();
      }
      let alertBoostrap = `<div class="alert alert-danger" role="alert">
      Error: Los datos ingresados no son validos. 
      </div>`
      listaCursos.insertAdjacentHTML('afterend', alertBoostrap)
    }

    formEditarEstu.remove();
  });
}

function buscarCurso(cursoIngresado) {
  
  cursoIngresado = cursoIngresado.toLowerCase();

  
  cursos.forEach((curso, index) => {
    const cursoDiv = document.querySelector(`.curso:nth-of-type(${index + 1})`); 
    if (cursoDiv) {
      if (curso.nombre.toLowerCase() !== cursoIngresado) {
        cursoDiv.style.display = 'none'; 
      } else {
        cursoDiv.style.display = 'block'; 
      }
    }
  });
}


let formBusquedaCurso = document.getElementById('form-busqueda-curso');

formBusquedaCurso.addEventListener('submit', (e) => {
  e.preventDefault(); 
  let cursoIngresado = document.getElementById('buscar-curso').value; 
  buscarCurso(cursoIngresado);
});

function mostrarTodosLosCursos() {
  document.querySelectorAll('.curso').forEach(cursoDiv => {
    cursoDiv.style.display = 'block'; 
  });
}

function buscarEstudiante(estudianteIngresado) {
  mostrarTodosLosCursos(); 

  estudianteIngresado = estudianteIngresado.toLowerCase();

  cursos.forEach((curso, index) => {
    const cursoDiv = document.querySelectorAll('.curso')[index]; 
    if (cursoDiv) {
      let estudianteEncontrado = false;

      curso.estudiantes.forEach(estudiante => {
        if (estudiante.nombre.toLowerCase() === estudianteIngresado) {
          estudianteEncontrado = true;
        }
      });

      cursoDiv.style.display = estudianteEncontrado ? 'block' : 'none';
    }
  });
}

let formBusquedaEstu = document.getElementById('form-busqueda-estudiante');
formBusquedaEstu.addEventListener('submit', (e) => {
  e.preventDefault();
  let estudianteIngresado = document.getElementById('buscar-estudiante').value;
  buscarEstudiante(estudianteIngresado);
});

let refrescar = document.getElementById('refrescar')

refrescar.addEventListener('click', ()=>{
  location.reload();
})


cargarCursos();
mostrarCursos();
actualizarCursosSelect();
