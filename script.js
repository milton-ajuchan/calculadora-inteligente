/* =====================================================
   ASISTENTE DE CAMBIO
   ===================================================== */


/* =====================================================
   ELEMENTOS DEL HTML
   ===================================================== */

const botonComprador = document.getElementById("modo-comprador");
const botonVendedor = document.getElementById("modo-vendedor");

const tituloCalculadora = document.getElementById("titulo-calculadora");

const panelComprador = document.getElementById("panel-comprador");
const panelVendedor = document.getElementById("panel-vendedor");

const cantidadComprador = document.getElementById("cantidad-comprador");
const pagoComprador = document.getElementById("pago-comprador");

const cantidadVendedor = document.getElementById("cantidad-vendedor");

const listaDenominaciones =
    document.getElementById("lista-denominaciones");

const totalRecibido =
    document.getElementById("total-recibido");

const resultado =
    document.getElementById("cambio");

const desglose =
    document.getElementById("desglose");

const botonCalcular =
    document.getElementById("boton-calcular");

const botonConfigurar =
    document.getElementById("boton-configurar");

const configuracion =
    document.getElementById("configuracion");

const botonCerrarConfiguracion =
    document.getElementById("boton-cerrar-configuracion");

const editorDenominaciones =
    document.getElementById("editor-denominaciones");

const botonAgregarDenominacion =
    document.getElementById("boton-agregar-denominacion");

const botonRestaurar =
    document.getElementById("boton-restaurar");

const simboloMoneda =
    document.getElementById("simbolo-moneda");

const teclas =
    document.querySelectorAll(".tecla");


/* =====================================================
   CONFIGURACIÓN DE DENOMINACIONES
   ===================================================== */

/*
   Los valores se guardan en centavos.

   Ejemplo:

   5 centavos = 5
   10 centavos = 10
   1 unidad = 100
   5 unidades = 500
*/

const denominacionesPorDefecto = [

    {
        tipo: "Moneda",
        valor: 5
    },

    {
        tipo: "Moneda",
        valor: 10
    },

    {
        tipo: "Moneda",
        valor: 25
    },

    {
        tipo: "Moneda",
        valor: 50
    },

    {
        tipo: "Moneda",
        valor: 100
    },

    {
        tipo: "Billete",
        valor: 500
    },

    {
        tipo: "Billete",
        valor: 1000
    },

    {
        tipo: "Billete",
        valor: 2000
    },

    {
        tipo: "Billete",
        valor: 5000
    },

    {
        tipo: "Billete",
        valor: 10000
    },

    {
        tipo: "Billete",
        valor: 20000
    }

];


/*
   Intentamos cargar la configuración guardada.

   Si todavía no existe, usamos los valores
   predeterminados.
*/

let denominaciones =
    cargarDenominaciones();

let moneda =
    localStorage.getItem("simboloMoneda") || "Q";

simboloMoneda.value = moneda;


/* =====================================================
   MODO ACTUAL
   ===================================================== */

let modoActual = "comprador";


/* =====================================================
   CAMPO ACTIVO PARA EL TECLADO
   ===================================================== */

let campoActivo = cantidadComprador;


/* =====================================================
   CARGAR DENOMINACIONES
   ===================================================== */

function cargarDenominaciones() {

    const guardadas =
        localStorage.getItem("denominaciones");

    if (guardadas) {

        try {

            return JSON.parse(guardadas);

        } catch (error) {

            return [...denominacionesPorDefecto];

        }

    }

    return [...denominacionesPorDefecto];
}


/* =====================================================
   GUARDAR DENOMINACIONES
   ===================================================== */

function guardarDenominaciones() {

    localStorage.setItem(
        "denominaciones",
        JSON.stringify(denominaciones)
    );

}


/* =====================================================
   FORMATEAR DINERO
   ===================================================== */

function formatearDinero(centavos) {

    const cantidad =
        centavos / 100;

    return (
        moneda +
        cantidad.toFixed(2)
    );
}


/* =====================================================
   FORMATEAR VALOR DE DENOMINACIÓN
   ===================================================== */

function formatearDenominacion(valor) {

    const cantidad =
        valor / 100;

    if (Number.isInteger(cantidad)) {

        return moneda + cantidad.toFixed(0);

    }

    return moneda + cantidad.toFixed(2);
}


/* =====================================================
   NOMBRE DE DENOMINACIÓN
   ===================================================== */

function obtenerNombreDenominacion(denominacion) {

    const valor =
        denominacion.valor;

    if (valor < 100) {

        return `${valor} centavos`;

    }

    if (valor === 100) {

        return "1 unidad";

    }

    return formatearDenominacion(valor);
}


/* =====================================================
   MOSTRAR DENOMINACIONES EN MODO VENDEDOR
   ===================================================== */

function mostrarDenominaciones() {

    listaDenominaciones.innerHTML = "";


    /*
       Las mostramos de mayor a menor.

       Esto facilita visualmente introducir primero
       los billetes grandes.
    */

    const ordenadas =
        [...denominaciones].sort(
            (a, b) => b.valor - a.valor
        );


    ordenadas.forEach((denominacion, indice) => {

        const contenedor =
            document.createElement("div");

        contenedor.className =
            "denominacion";


        const info =
            document.createElement("div");

        info.className =
            "denominacion-info";


        const nombre =
            document.createElement("span");

        nombre.className =
            "denominacion-nombre";

        nombre.textContent =
            formatearDenominacion(
                denominacion.valor
            );


        const tipo =
            document.createElement("span");

        tipo.className =
            "denominacion-tipo";

        tipo.textContent =
            denominacion.tipo;


        info.appendChild(nombre);
        info.appendChild(tipo);


        const cantidad =
            document.createElement("input");

        cantidad.type =
            "number";

        cantidad.min =
            "0";

        cantidad.step =
            "1";

        cantidad.value =
            "0";

        cantidad.className =
            "cantidad-denominacion";

        cantidad.dataset.valor =
            denominacion.valor;


        cantidad.addEventListener(
            "input",
            actualizarTotalRecibido
        );


        contenedor.appendChild(info);
        contenedor.appendChild(cantidad);

        listaDenominaciones.appendChild(
            contenedor
        );

    });


    actualizarTotalRecibido();

}


/* =====================================================
   CALCULAR TOTAL RECIBIDO
   ===================================================== */

function obtenerTotalRecibido() {

    let total = 0;

    const cantidades =
        document.querySelectorAll(
            ".cantidad-denominacion"
        );


    cantidades.forEach(campo => {

        const cantidad =
            Number(campo.value) || 0;

        const valor =
            Number(campo.dataset.valor);

        total +=
            cantidad * valor;

    });


    return total;
}


/* =====================================================
   ACTUALIZAR TOTAL RECIBIDO
   ===================================================== */

function actualizarTotalRecibido() {

    const total =
        obtenerTotalRecibido();

    totalRecibido.textContent =
        formatearDinero(total);

}


/* =====================================================
   CAMBIAR A MODO COMPRADOR
   ===================================================== */

botonComprador.addEventListener(
    "click",
    function() {

        modoActual =
            "comprador";

        tituloCalculadora.textContent =
            "Modo comprador";

        panelComprador.classList.remove(
            "oculto"
        );

        panelVendedor.classList.add(
            "oculto"
        );

        botonComprador.classList.add(
            "activo"
        );

        botonVendedor.classList.remove(
            "activo"
        );

        campoActivo =
            cantidadComprador;

        limpiarResultado();

    }
);


/* =====================================================
   CAMBIAR A MODO VENDEDOR
   ===================================================== */

botonVendedor.addEventListener(
    "click",
    function() {

        modoActual =
            "vendedor";

        tituloCalculadora.textContent =
            "Modo vendedor";

        panelComprador.classList.add(
            "oculto"
        );

        panelVendedor.classList.remove(
            "oculto"
        );

        botonComprador.classList.remove(
            "activo"
        );

        botonVendedor.classList.add(
            "activo"
        );

        campoActivo =
            cantidadVendedor;

        mostrarDenominaciones();

        limpiarResultado();

    }
);


/* =====================================================
   DETECTAR CAMPO ACTIVO
   ===================================================== */

cantidadComprador.addEventListener(
    "focus",
    function() {

        campoActivo =
            cantidadComprador;

    }
);

pagoComprador.addEventListener(
    "focus",
    function() {

        campoActivo =
            pagoComprador;

    }
);

cantidadVendedor.addEventListener(
    "focus",
    function() {

        campoActivo =
            cantidadVendedor;

    }
);


/* =====================================================
   ENTER PARA CALCULAR
   ===================================================== */

cantidadComprador.addEventListener(
    "keydown",
    function(event) {

        if (event.key === "Enter") {

            calcular();

        }

    }
);

pagoComprador.addEventListener(
    "keydown",
    function(event) {

        if (event.key === "Enter") {

            calcular();

        }

    }
);

cantidadVendedor.addEventListener(
    "keydown",
    function(event) {

        if (event.key === "Enter") {

            calcular();

        }

    }
);


/* =====================================================
   BOTÓN CALCULAR
   ===================================================== */

botonCalcular.addEventListener(
    "click",
    calcular
);


/* =====================================================
   FUNCIÓN PRINCIPAL DE CÁLCULO
   ===================================================== */

function calcular() {

    if (modoActual === "comprador") {

        calcularComprador();

    } else {

        calcularVendedor();

    }

}


/* =====================================================
   CALCULAR MODO COMPRADOR
   ===================================================== */

function calcularComprador() {

    const valor =
        convertirACentavos(
            cantidadComprador.value
        );

    const pago =
        convertirACentavos(
            pagoComprador.value
        );


    if (valor <= 0 || pago < 0) {

        resultado.textContent =
            formatearDinero(0);

        desglose.classList.add(
            "oculto"
        );

        return;

    }


    const cambio =
        pago - valor;


    resultado.textContent =
        formatearDinero(cambio);


    /*
       En comprador NO mostramos desglose.
    */

    desglose.classList.add(
        "oculto"
    );


    if (cambio < 0) {

        resultado.textContent =
            "Faltan " +
            formatearDinero(
                Math.abs(cambio)
            );

        resultado.classList.add(
            "cambio-negativo"
        );

    } else {

        resultado.classList.remove(
            "cambio-negativo"
        );

    }

}


/* =====================================================
   CALCULAR MODO VENDEDOR
   ===================================================== */

function calcularVendedor() {

    const valorVenta =
        convertirACentavos(
            cantidadVendedor.value
        );

    const recibido =
        obtenerTotalRecibido();


    if (valorVenta <= 0) {

        resultado.textContent =
            formatearDinero(0);

        desglose.classList.add(
            "oculto"
        );

        return;

    }


    const cambio =
        recibido - valorVenta;


    if (cambio < 0) {

        const falta =
            Math.abs(cambio);

        resultado.textContent =
            "Faltan " +
            formatearDinero(falta);

        resultado.classList.add(
            "cambio-negativo"
        );

        desglose.classList.add(
            "oculto"
        );

        return;

    }


    resultado.classList.remove(
        "cambio-negativo"
    );


    resultado.textContent =
        formatearDinero(cambio);


    /*
       Si no hay cambio.
    */

    if (cambio === 0) {

        mostrarDesglose(
            [],
            0
        );

        return;

    }


    /*
       Buscamos la mejor combinación
       de monedas y billetes.
    */

    const solucion =
        encontrarMejorCambio(
            cambio
        );


    mostrarDesglose(
        solucion.combinacion,
        solucion.restante
    );

}


/* =====================================================
   CONVERTIR DINERO A CENTAVOS
   ===================================================== */

function convertirACentavos(valor) {

    const numero =
        Number(valor);

    if (!Number.isFinite(numero)) {

        return 0;

    }

    return Math.round(
        numero * 100
    );

}


/* =====================================================
   ENCONTRAR MEJOR CAMBIO
   ===================================================== */

/*
   Utilizamos programación dinámica.

   Esto permite trabajar con denominaciones
   personalizadas y encontrar una combinación
   que utilice la menor cantidad de unidades
   posible.
*/

function encontrarMejorCambio(cambio) {

    const monedas =
        denominaciones
            .filter(d => d.valor > 0)
            .map(d => ({
                valor: d.valor,
                tipo: d.tipo
            }));


    /*
       Ordenamos de mayor a menor solamente
       para que el resultado visual sea más claro.
    */

    monedas.sort(
        (a, b) => b.valor - a.valor
    );


    const infinito =
        Number.MAX_SAFE_INTEGER;


    const dp =
        new Array(cambio + 1)
            .fill(infinito);


    const anterior =
        new Array(cambio + 1)
            .fill(null);


    dp[0] = 0;


    /*
       Calculamos la cantidad mínima de
       monedas/billetes para cada valor.
    */

    for (
        let cantidad = 1;
        cantidad <= cambio;
        cantidad++
    ) {

        for (
            const moneda of monedas
        ) {

            if (
                moneda.valor <= cantidad &&
                dp[
                    cantidad -
                    moneda.valor
                ] !== infinito
            ) {

                const nuevaCantidad =
                    dp[
                        cantidad -
                        moneda.valor
                    ] + 1;


                if (
                    nuevaCantidad <
                    dp[cantidad]
                ) {

                    dp[cantidad] =
                        nuevaCantidad;

                    anterior[cantidad] =
                        moneda;

                }

            }

        }

    }


    /*
       Si no existe una combinación exacta,
       devolvemos la mayor cantidad posible.
    */

    if (dp[cambio] === infinito) {

        let mejorCantidad = 0;

        for (
            let i = cambio;
            i >= 0;
            i--
        ) {

            if (
                dp[i] !== infinito
            ) {

                mejorCantidad = i;
                break;

            }

        }


        return construirCombinacion(
            mejorCantidad,
            anterior
        );

    }


    return construirCombinacion(
        cambio,
        anterior
    );

}


/* =====================================================
   CONSTRUIR COMBINACIÓN
   ===================================================== */

function construirCombinacion(
    cantidad,
    anterior
) {

    const combinacion = [];


    let actual =
        cantidad;


    while (
        actual > 0 &&
        anterior[actual]
    ) {

        const moneda =
            anterior[actual];


        combinacion.push(
            moneda
        );


        actual -=
            moneda.valor;

    }


    /*
       Agrupamos monedas/billetes iguales.
    */

    const agrupado = {};


    combinacion.forEach(moneda => {

        const clave =
            `${moneda.tipo}-${moneda.valor}`;


        if (!agrupado[clave]) {

            agrupado[clave] = {
                tipo: moneda.tipo,
                valor: moneda.valor,
                cantidad: 0
            };

        }


        agrupado[clave].cantidad++;

    });


    return {

        combinacion:
            Object.values(agrupado)
                .sort(
                    (a, b) =>
                        b.valor -
                        a.valor
                ),

        restante:
            cantidad -
            combinacion.reduce(
                (total, moneda) =>
                    total +
                    moneda.valor,
                0
            )

    };

}


/* =====================================================
   MOSTRAR DESGLOSE
   ===================================================== */

function mostrarDesglose(
    combinacion,
    restante
) {

    desglose.innerHTML = "";


    const titulo =
        document.createElement("h3");

    titulo.textContent =
        "Desglose del cambio";


    desglose.appendChild(
        titulo
    );


    if (combinacion.length === 0) {

        const mensaje =
            document.createElement("p");

        mensaje.textContent =
            "No hay cambio que entregar.";

        desglose.appendChild(
            mensaje
        );

        desglose.classList.remove(
            "oculto"
        );

        return;

    }


    combinacion.forEach(elemento => {

        const fila =
            document.createElement("div");

        fila.className =
            "elemento-desglose";


        const nombre =
            document.createElement("span");


        const textoUnidad =
            elemento.cantidad === 1
                ? elemento.tipo.toLowerCase()
                : elemento.tipo.toLowerCase() + "s";


        nombre.textContent =
            `${elemento.cantidad} ${textoUnidad} de ${formatearDenominacion(elemento.valor)}`;


        const subtotal =
            document.createElement("strong");


        subtotal.textContent =
            formatearDinero(
                elemento.valor *
                elemento.cantidad
            );


        fila.appendChild(
            nombre
        );

        fila.appendChild(
            subtotal
        );


        desglose.appendChild(
            fila
        );

    });


    if (restante > 0) {

        const aviso =
            document.createElement("div");

        aviso.className =
            "aviso-desglose";


        aviso.textContent =
            `No existe una combinación exacta con las denominaciones configuradas. Quedan ${formatearDinero(restante)} sin poder desglosarse.`;


        desglose.appendChild(
            aviso
        );

    }


    desglose.classList.remove(
        "oculto"
    );

}


/* =====================================================
   LIMPIAR RESULTADO
   ===================================================== */

function limpiarResultado() {

    resultado.textContent =
        formatearDinero(0);

    resultado.classList.remove(
        "cambio-negativo"
    );

    desglose.innerHTML = "";

    desglose.classList.add(
        "oculto"
    );

}


/* =====================================================
   TECLADO NUMÉRICO
   ===================================================== */

teclas.forEach(tecla => {

    /*
       Ignoramos el botón calcular porque
       tiene su propio evento.
    */

    if (
        tecla.id === "boton-calcular"
    ) {

        return;

    }


    tecla.addEventListener(
        "click",
        function() {

            const numero =
                tecla.dataset.tecla;

            const accion =
                tecla.dataset.accion;


            if (numero !== undefined) {

                escribirEnCampo(
                    numero
                );

            }


            if (accion === "borrar") {

                borrarUltimoCaracter();

            }


            if (accion === "limpiar") {

                limpiarCampoActivo();

            }

        }

    );

});


/* =====================================================
   ESCRIBIR EN CAMPO ACTIVO
   ===================================================== */

function escribirEnCampo(valor) {

    if (!campoActivo) {

        return;

    }


    /*
       Evitamos poner más de un punto decimal.
    */

    if (
        valor === "." &&
        campoActivo.value.includes(".")
    ) {

        return;

    }


    campoActivo.value +=
        valor;


    campoActivo.dispatchEvent(
        new Event("input")
    );

}


/* =====================================================
   BORRAR ÚLTIMO CARÁCTER
   ===================================================== */

function borrarUltimoCaracter() {

    if (!campoActivo) {

        return;

    }


    campoActivo.value =
        campoActivo.value.slice(
            0,
            -1
        );

}


/* =====================================================
   LIMPIAR CAMPO ACTIVO
   ===================================================== */

function limpiarCampoActivo() {

    if (!campoActivo) {

        return;

    }


    campoActivo.value = "";

}


/* =====================================================
   CONFIGURACIÓN
   ===================================================== */


/*
   Abrir configuración.
*/

botonConfigurar.addEventListener(
    "click",
    function() {

        configuracion.classList.remove(
            "oculto"
        );

        mostrarEditorDenominaciones();

        configuracion.scrollIntoView({
            behavior: "smooth"
        });

    }
);


/*
   Cerrar configuración.
*/

botonCerrarConfiguracion.addEventListener(
    "click",
    function() {

        configuracion.classList.add(
            "oculto"
        );

    }
);


/* =====================================================
   MOSTRAR EDITOR DE DENOMINACIONES
   ===================================================== */

function mostrarEditorDenominaciones() {

    editorDenominaciones.innerHTML =
        "";


    denominaciones.forEach(
        (denominacion, indice) => {

            const fila =
                document.createElement("div");

            fila.className =
                "config-denominacion";


            /*
               Tipo.
            */

            const tipo =
                document.createElement("select");

            const opcionMoneda =
                document.createElement("option");

            opcionMoneda.value =
                "Moneda";

            opcionMoneda.textContent =
                "Moneda";


            const opcionBillete =
                document.createElement("option");

            opcionBillete.value =
                "Billete";

            opcionBillete.textContent =
                "Billete";


            tipo.appendChild(
                opcionMoneda
            );

            tipo.appendChild(
                opcionBillete
            );


            tipo.value =
                denominacion.tipo;


            /*
               Valor.
            */

            const valor =
                document.createElement("input");

            valor.type =
                "number";

            valor.min =
                "0.01";

            valor.step =
                "0.01";

            valor.value =
                (
                    denominacion.valor /
                    100
                ).toFixed(2);


            /*
               Botón eliminar.
            */

            const eliminar =
                document.createElement("button");

            eliminar.className =
                "boton-eliminar";

            eliminar.textContent =
                "🗑";


            /*
               Cambiar tipo.
            */

            tipo.addEventListener(
                "change",
                function() {

                    denominacion.tipo =
                        tipo.value;

                    guardarDenominaciones();

                    mostrarDenominaciones();

                }
            );


            /*
               Cambiar valor.
            */

            valor.addEventListener(
                "change",
                function() {

                    const nuevoValor =
                        Number(valor.value);


                    if (
                        nuevoValor <= 0 ||
                        !Number.isFinite(nuevoValor)
                    ) {

                        return;

                    }


                    denominacion.valor =
                        Math.round(
                            nuevoValor *
                            100
                        );


                    guardarDenominaciones();

                    mostrarDenominaciones();

                }
            );


            /*
               Eliminar denominación.
            */

            eliminar.addEventListener(
                "click",
                function() {

                    denominaciones.splice(
                        indice,
                        1
                    );

                    guardarDenominaciones();

                    mostrarEditorDenominaciones();

                    mostrarDenominaciones();

                }
            );


            fila.appendChild(
                tipo
            );

            fila.appendChild(
                valor
            );

            fila.appendChild(
                eliminar
            );


            editorDenominaciones.appendChild(
                fila
            );

        }
    );

}


/* =====================================================
   AGREGAR DENOMINACIÓN
   ===================================================== */

botonAgregarDenominacion.addEventListener(
    "click",
    function() {

        denominaciones.push({

            tipo: "Moneda",

            valor: 100

        });


        guardarDenominaciones();

        mostrarEditorDenominaciones();

        mostrarDenominaciones();

    }
);


/* =====================================================
   CAMBIAR SÍMBOLO DE MONEDA
   ===================================================== */

simboloMoneda.addEventListener(
    "input",
    function() {

        moneda =
            simboloMoneda.value.trim();


        if (moneda === "") {

            moneda = "Q";

        }


        localStorage.setItem(
            "simboloMoneda",
            moneda
        );


        mostrarDenominaciones();

        actualizarTotalRecibido();

        /*
           Actualizamos el resultado actual.
        */

        if (
            modoActual === "comprador" &&
            cantidadComprador.value &&
            pagoComprador.value
        ) {

            calcular();

        }

        if (
            modoActual === "vendedor" &&
            cantidadVendedor.value
        ) {

            calcular();

        }

    }
);


/* =====================================================
   RESTAURAR CONFIGURACIÓN
   ===================================================== */

botonRestaurar.addEventListener(
    "click",
    function() {

        const confirmar =
            confirm(
                "¿Quieres restaurar las denominaciones originales?"
            );


        if (!confirmar) {

            return;

        }


        denominaciones =
            denominacionesPorDefecto.map(
                denominacion => ({
                    ...denominacion
                })
            );


        moneda = "Q";

        simboloMoneda.value =
            "Q";


        localStorage.setItem(
            "simboloMoneda",
            "Q"
        );


        guardarDenominaciones();

        mostrarEditorDenominaciones();

        mostrarDenominaciones();

        limpiarResultado();

    }
);


/* =====================================================
   INICIALIZACIÓN
   ===================================================== */

mostrarDenominaciones();