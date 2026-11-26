/* Injects shared chrome: sprite, app bar, nav sheet, snackbar.
   Page sets <html data-title="ynubo"> and <body data-page="home">. */
(function(){
  const root = document.documentElement;
  const title = root.dataset.title || "ynubo";
  const page = document.body.dataset.page || "";

  function href(path){
    if (path === "/") return "/";
    return path;
  }

  const NAV = [
    ["home", "/", "i-home", "Главная"],
    ["projects", "/projects/", "i-code", "Проекты"],
    ["about", "/about/", "i-person", "Обо мне"]
  ];

  const sprite = document.createElement("div");
  sprite.hidden = true;
  sprite.setAttribute("aria-hidden", "true");
  sprite.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  sprite.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg">
  <symbol id="i-arrow_back" viewBox="0 -960 960 960"><path d="m313-440 196 196q12 12 11.5 28T508-188q-12 11-28 11.5T452-188L188-452q-6-6-8.5-13t-2.5-15q0-8 2.5-15t8.5-13l264-264q11-11 27.5-11t28.5 11q12 12 12 28.5T508-715L313-520h447q17 0 28.5 11.5T800-480q0 17-11.5 28.5T760-440H313Z"/></symbol>
  <symbol id="i-arrow_outward" viewBox="0 -960 960 960"><path d="M640-624 284-268q-11 11-28 11t-28-11q-11-11-11-28t11-28l356-356H280q-17 0-28.5-11.5T240-720q0-17 11.5-28.5T280-760h400q17 0 28.5 11.5T720-720v400q0 17-11.5 28.5T680-280q-17 0-28.5-11.5T640-320v-304Z"/></symbol>
  <symbol id="i-chevron_right" viewBox="0 -960 960 960"><path d="M504-480 348-636q-11-11-11-28t11-28q11-11 28-11t28 11l184 184q6 6 8.5 13t2.5 15q0 8-2.5 15t-8.5 13L404-268q-11 11-28 11t-28-11q-11-11-11-28t11-28l156-156Z"/></symbol>
  <symbol id="i-menu" viewBox="0 -960 960 960"><path d="M160-240q-17 0-28.5-11.5T120-280q0-17 11.5-28.5T160-320h640q17 0 28.5 11.5T840-280q0 17-11.5 28.5T800-240H160Zm0-200q-17 0-28.5-11.5T120-480q0-17 11.5-28.5T160-520h640q17 0 28.5 11.5T840-480q0 17-11.5 28.5T800-440H160Zm0-200q-17 0-28.5-11.5T120-680q0-17 11.5-28.5T160-720h640q17 0 28.5 11.5T840-680q0 17-11.5 28.5T800-640H160Z"/></symbol>
  <symbol id="i-close" viewBox="0 -960 960 960"><path d="M480-424 284-228q-11 11-28 11t-28-11q-11-11-11-28t11-28l196-196-196-196q-11-11-11-28t11-28q11-11 28-11t28 11l196 196 196-196q11-11 28-11t28 11q11 11 11 28t-11 28L536-480l196 196q11 11 11 28t-11 28q-11 11-28 11t-28-11L480-424Z"/></symbol>
  <symbol id="i-dark_mode" viewBox="0 -960 960 960"><path d="M480-120q-151 0-255.5-104.5T120-480q0-138 90-239.5T440-838q13-2 23 3.5t16 14.5q6 9 6.5 21t-7.5 23q-17 26-25.5 55t-8.5 61q0 90 63 153t153 63q31 0 61.5-9t54.5-25q11-7 22.5-6.5T819-479q10 5 15.5 15t3.5 24q-14 138-117.5 229T480-120Z"/></symbol>
  <symbol id="i-light_mode" viewBox="0 -960 960 960"><path d="M480-360q50 0 85-35t35-85q0-50-35-85t-85-35q-50 0-85 35t-35 85q0 50 35 85t85 35Zm0 80q-83 0-141.5-58.5T280-480q0-83 58.5-141.5T480-680q83 0 141.5 58.5T680-480q0 83-58.5 141.5T480-280ZM80-440v-80h80v80H80Zm720 0v-80h80v80h-80ZM440-760v-80h80v80h-80Zm0 720v-80h80v80h-80ZM256-650l-56-56 56-58 58 56-58 58Zm448 448-56-56 56-58 58 56-58 58Zm0-504 58-56 56 58-58 56-56-58ZM198-198l58-56 56 56-58 58-56-58Z"/></symbol>
  <symbol id="i-check_circle" viewBox="0 -960 960 960"><path d="m424-408-86-86q-11-11-28-11t-28 11q-11 11-11 28t11 28l114 114q12 12 28 12t28-12l226-226q11-11 11-28t-11-28q-11-11-28-11t-28 11L424-408Zm56 328q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z"/></symbol>
  <symbol id="i-content_copy" viewBox="0 -960 960 960"><path d="M360-240q-33 0-56.5-23.5T280-320v-480q0-33 23.5-56.5T360-880h360q33 0 56.5 23.5T800-800v480q0 33-23.5 56.5T720-240H360Zm0-80h360v-480H360v480ZM200-80q-33 0-56.5-23.5T120-160v-520q0-17 11.5-28.5T160-720q17 0 28.5 11.5T200-680v520h400q17 0 28.5 11.5T640-120q0 17-11.5 28.5T600-80H200Z"/></symbol>
  <symbol id="i-person" viewBox="0 -960 960 960"><path d="M480-480q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47ZM160-240v-32q0-34 17.5-62.5T224-378q62-31 126-46.5T480-440q66 0 130 15.5T736-378q29 15 46.5 43.5T800-272v32q0 33-23.5 56.5T720-160H240q-33 0-56.5-23.5T160-240Z"/></symbol>
  <symbol id="i-badge" viewBox="0 -960 960 960"><path d="M160-80q-33 0-56.5-23.5T80-160v-440q0-33 23.5-56.5T160-680h200v-120q0-33 23.5-56.5T440-880h80q33 0 56.5 23.5T600-800v120h200q33 0 56.5 23.5T880-600v440q0 33-23.5 56.5T800-80H160Zm280-520h80v-200h-80v200Z"/></symbol>
  <symbol id="i-location" viewBox="0 -960 960 960"><path d="M480-480q33 0 56.5-23.5T560-560q0-33-23.5-56.5T480-640q-33 0-56.5 23.5T400-560q0 33 23.5 56.5T480-480Zm0 294q122-112 181-203.5T720-552q0-109-69.5-178.5T480-800q-101 0-170.5 69.5T240-552q0 71 59 162.5T480-186Z"/></symbol>
  <symbol id="i-psychology" viewBox="0 -960 960 960"><path d="M240-80v-172q-57-52-88.5-121.5T120-520q0-150 105-255t255-105q125 0 221.5 73.5T827-600h-87q-29-66-91-108t-149-42q-116 0-198 82t-82 198q0 66 28 122t78 96v92h480v-80H240Zm360-280q17 0 28.5-11.5T640-400q0-17-11.5-28.5T600-440q-17 0-28.5 11.5T560-400q0 17 11.5 28.5T600-360Z"/></symbol>
  <symbol id="i-send" viewBox="0 -960 960 960"><path d="M120-160v-240l320-80-320-80v-240l760 320-760 320Z"/></symbol>
  <symbol id="i-podcasts" viewBox="0 -960 960 960"><path d="M480-80q-33 0-56.5-23.5T400-160q0-33 23.5-56.5T480-240q33 0 56.5 23.5T560-160q0 33-23.5 56.5T480-80Zm0-240q-50 0-85-35t-35-85v-160q0-50 35-85t85-35q50 0 85 35t35 85v160q0 50-35 85t-85 35Zm-200 40q-17 0-28.5-11.5T240-320q0-92 64-156t156-64q92 0 156 64t64 156q0 17-11.5 28.5T640-280q-17 0-28.5-11.5T600-320q0-50-35-85t-85-35q-50 0-85 35t-35 85q0 17-11.5 28.5T280-280Z"/></symbol>
  <symbol id="i-code" viewBox="0 -960 960 960"><path d="M320-240 80-480l240-240 57 57-184 183 184 183-57 57Zm320 0-57-57 184-183-184-183 57-57 240 240-240 240Z"/></symbol>
  <symbol id="i-terminal" viewBox="0 -960 960 960"><path d="M160-160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h640q33 0 56.5 23.5T880-720v480q0 33-23.5 56.5T800-160H160Zm187-200-76-76 76-76 56 56-48 48 48 48-56 56Zm133 40v-80h240v80H480Z"/></symbol>
  <symbol id="i-smart_toy" viewBox="0 -960 960 960"><path d="M160-240q-33 0-56.5-23.5T80-320v-320q0-33 23.5-56.5T160-720h160v-80h80v80h160v-80h80v80h160q33 0 56.5 23.5T880-640v320q0 33-23.5 56.5T800-240H160Zm80-120q25 0 42.5-17.5T300-420q0-25-17.5-42.5T240-480q-25 0-42.5 17.5T180-420q0 25 17.5 42.5T240-360Zm480 0q25 0 42.5-17.5T780-420q0-25-17.5-42.5T720-480q-25 0-42.5 17.5T660-420q0 25 17.5 42.5T720-360Z"/></symbol>
  <symbol id="i-language" viewBox="0 -960 960 960"><path d="M480-80q-82 0-155-31.5t-127.5-86Q143-252 111.5-325T80-480q0-83 31.5-155.5t86-127Q252-817 325-848.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 82-31.5 155t-85.5 127.5q-54 54.5-127 86T480-80Zm-40-82v-78q-33 0-56.5-23.5T360-320v-40L168-552q-3 18-5.5 36t-2.5 36q0 121 79.5 212T440-162Zm276-102q20-22 36-47.5t26.5-53q10.5-27.5 16-56.5t6-59q1-147-90-256.5T440-838v18q0 33-23.5 56.5T360-740h-80v80q0 17-11.5 28.5T240-620h-80v80h240q17 0 28.5 11.5T440-500v120h40q26 0 47 15.5t29 40.5Z"/></symbol>
  <symbol id="i-home" viewBox="0 -960 960 960"><path d="M160-120v-480l320-240 320 240v480H560v-280H400v280H160Z"/></symbol>
  <symbol id="i-info" viewBox="0 -960 960 960"><path d="M440-280h80v-240h-80v240Zm40-320q17 0 28.5-11.5T520-640q0-17-11.5-28.5T480-680q-17 0-28.5 11.5T440-640q0 17 11.5 28.5T480-600Zm0 520q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z"/></symbol>
  <symbol id="i-link" viewBox="0 -960 960 960"><path d="M440-280H280q-83 0-141.5-58.5T80-480q0-83 58.5-141.5T280-680h160v80H280q-50 0-85 35t-35 85q0 50 35 85t85 35h160v80ZM320-440v-80h320v80H320Zm200 160v-80h160q50 0 85-35t35-85q0-50-35-85t-85-35H520v-80h160q83 0 141.5 58.5T880-480q0 83-58.5 141.5T680-280H520Z"/></symbol>
  <symbol id="i-schedule" viewBox="0 -960 960 960"><path d="M480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q116 0 198-82t82-198q0-116-82-198t-198-82q-116 0-198 82t-82 198q0 116 82 198t198 82Zm40-196 128-128-56-56-112 112V-680h-80v204l120 120Z"/></symbol>
  <symbol id="i-mail" viewBox="0 -960 960 960"><path d="M160-160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h640q33 0 56.5 23.5T880-720v480q0 33-23.5 56.5T800-160H160Zm320-280L160-640v400h640v-400L480-440Zm0-80 320-200H160l320 200ZM160-640v-80 480-400Z"/></symbol>
  <symbol id="i-shield" viewBox="0 -960 960 960"><path d="M480-80q-139-35-229.5-159.5T160-516v-244l320-120 320 120v244q0 152-90.5 276.5T480-80Z"/></symbol>
  <symbol id="i-error" viewBox="0 -960 960 960"><path d="M480-280q17 0 28.5-11.5T520-320q0-17-11.5-28.5T480-360q-17 0-28.5 11.5T440-320q0 17 11.5 28.5T480-280Zm0-160q17 0 28.5-11.5T520-480v-160q0-17-11.5-28.5T480-680q-17 0-28.5 11.5T440-640v160q0 17 11.5 28.5T480-440Zm0 360q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z"/></symbol>
  <symbol id="i-construction" viewBox="0 -960 960 960"><path d="M756-120 537-339l84-84 219 219-84 84Zm-552 0-84-84 376-376-78-78q-23 13-48 19.5t-52 6.5q-83 0-141.5-58.5T118-832q0-27 6.5-52t19.5-48l146 146 90-90-146-146q23-13 48-19.5t52-6.5q83 0 141.5 58.5T534-790q0 27-6.5 52T508-690l78 78 85-85-48-48 56-56 160 160-56 56-48-48-85 85 104 104-84 84L204-120Z"/></symbol>
  <symbol id="i-music" viewBox="0 -960 960 960"><path d="M400-120q-66 0-113-47t-47-113q0-66 47-113t113-47q23 0 42.5 5.5T480-418v-422h240v160H560v400q0 66-47 113t-113 47Z"/></symbol>
  <symbol id="i-sports" viewBox="0 -960 960 960"><path d="M480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z"/></symbol>
  <symbol id="i-github" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.52 2.87 8.35 6.84 9.71.5.1.68-.22.68-.49 0-.24-.01-.87-.01-1.71-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.57 2.34 1.12 2.91.86.09-.67.35-1.12.63-1.38-2.22-.26-4.55-1.14-4.55-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.32.1-2.75 0 0 .84-.27 2.75 1.05A9.35 9.35 0 0 1 12 6.84c.85 0 1.7.12 2.5.34 1.9-1.32 2.74-1.05 2.74-1.05.55 1.43.2 2.49.1 2.75.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.8-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.81 0 .27.18.6.69.49A10.03 10.03 0 0 0 22 12.26C22 6.58 17.52 2 12 2Z"/></symbol>
  <symbol id="i-telegram" viewBox="0 0 24 24"><path d="M9.04 15.27 8.9 18.8c.36 0 .52-.16.7-.34l1.68-1.61 3.48 2.56c.64.35 1.1.17 1.27-.59l2.3-10.84c.21-.86-.31-1.2-.88-1L3.7 10.3c-.84.33-.83.8-.14 1.01l3.46 1.08 8.03-5.06c.38-.23.72-.1.44.15L9.04 15.27Z"/></symbol>
  <symbol id="i-twitch" viewBox="0 0 24 24"><path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0 1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z"/></symbol>
  <symbol id="i-chat" viewBox="0 -960 960 960"><path d="m240-240-92 92q-19 19-43.5 8.5T80-177v-623q0-33 23.5-56.5T160-880h640q33 0 56.5 23.5T880-800v480q0 33-23.5 56.5T800-240H240Z"/></symbol>
  <symbol id="i-steam" viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-10 9.55l5.52 2.27a2.8 2.8 0 0 1 1.62-.52l2.42-3.5v-.05a3.7 3.7 0 1 1 3.7 3.7h-.08l-3.45 2.46a2.82 2.82 0 0 1-5.5.7L2.3 15.1A10 10 0 1 0 12 2Zm-4.2 14.55 1.78.73a2.1 2.1 0 0 0 1.18-1.5 2.1 2.1 0 0 0-1.5-2.55 2.1 2.1 0 0 0-2.4.9l.94 2.42Zm7.55-7.7a2.45 2.45 0 1 0-2.45-2.45 2.45 2.45 0 0 0 2.45 2.45Zm0-4.2a1.75 1.75 0 1 1-1.75 1.75A1.75 1.75 0 0 1 15.35 4.65Z"/></symbol>
  <symbol id="i-spotify" viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 .01 20.01A10 10 0 0 0 12 2Zm4.58 14.45a.62.62 0 0 1-.86.2c-2.35-1.44-5.3-1.76-8.78-.97a.62.62 0 1 1-.28-1.22c3.8-.87 7.06-.5 9.7 1.12.3.18.39.57.22.87Zm1.22-2.72a.78.78 0 0 1-1.07.26c-2.69-1.65-6.79-2.13-9.97-1.17a.78.78 0 0 1-.45-1.49c3.64-1.1 8.16-.57 11.26 1.34.36.22.48.7.23 1.06Zm.1-2.83C14.7 9.05 9.15 8.86 6.3 9.73a.93.93 0 1 1-.54-1.79c3.28-1 9.5-.8 13.25 1.34a.93.93 0 0 1-.96 1.62Z"/></symbol>
  <symbol id="i-delete" viewBox="0 -960 960 960"><path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z"/></symbol>
  <symbol id="i-palette" viewBox="0 -960 960 960"><path d="M480-80q-82 0-155-31.5t-127.5-86Q143-252 111.5-325T80-480q0-83 32.5-156t88-127Q256-817 330-848.5T488-880q80 0 151 27.5t124.5 76q53.5 48.5 85 114T880-518q0 115-70 176.5T640-280h-74q-9 0-12.5 5t-3.5 12q0 12 15 34.5t15 51.5q0 50-27.5 74T480-80Z"/></symbol>
  <symbol id="i-computer" viewBox="0 -960 960 960"><path d="M40-120v-80h880v80H40Zm120-120q-33 0-56.5-23.5T80-320v-440q0-33 23.5-56.5T160-840h640q33 0 56.5 23.5T880-760v440q0 33-23.5 56.5T800-240H160Zm0-80h640v-440H160v440Zm0 0v-440 440Z"/></symbol>
</svg>`;
  document.body.prepend(sprite);

  const bar = document.createElement("header");
  bar.className = "bar";
  bar.id = "bar";
  bar.innerHTML =
    '<div class="bar-in">' +
      '<span class="bar-lead">' +
        '<button class="icon-btn state" id="topBtn" type="button" aria-label="Наверх" tabindex="-1"><svg class="ic" aria-hidden="true"><use href="#i-arrow_back"/></svg></button>' +
      '</span>' +
      '<span class="bar-actions">' +
        '<button class="icon-btn state" id="menuBtn" type="button" aria-label="Меню"><svg class="ic" aria-hidden="true"><use href="#i-menu"/></svg></button>' +
        '<button class="icon-btn state" id="themeBtn" type="button" aria-label="Сменить тему"><svg class="ic th-ic th-moon" aria-hidden="true"><use href="#i-dark_mode"/></svg><svg class="ic th-ic th-sun" aria-hidden="true"><use href="#i-light_mode"/></svg></button>' +
      '</span>' +
    '</div>' +
    '<span class="ftitle display-s em" id="ftitle" aria-hidden="true"></span>';
  bar.querySelector("#ftitle").textContent = title;

  const sheet = document.createElement("div");
  sheet.className = "navsheet";
  sheet.id = "navsheet";
  sheet.innerHTML =
    '<div class="sheet" role="dialog" aria-label="Навигация">' +
      '<div class="sheet-h"><strong>ynubo</strong><button class="icon-btn state" type="button" data-close aria-label="Закрыть"><svg class="ic"><use href="#i-close"/></svg></button></div>' +
      NAV.map(([id, path, icon, label]) =>
        '<a class="item state" href="' + href(path) + '"' + (page === id ? ' aria-current="page"' : "") + '>' +
          '<span class="ld c-c"><svg class="ic"><use href="#' + icon + '"/></svg></span>' +
          '<span class="txt"><span class="hl">' + label + '</span></span>' +
          '<svg class="ic tr"><use href="#i-chevron_right"/></svg></a>'
      ).join("") +
    '</div>';

  const snk = document.createElement("div");
  snk.className = "snk";
  snk.id = "snk";
  snk.setAttribute("role", "status");
  snk.innerHTML = '<svg class="ic" aria-hidden="true"><use href="#i-check_circle"/></svg><span id="snkT">Скопировано</span>';

  document.body.prepend(bar);
  document.body.append(sheet, snk);

  const big = document.getElementById("bigTitle");
  if (big && !big.textContent.trim()) big.textContent = title;

  /* GoatCounter: включается атрибутом <html data-analytics="код">.
     Пустой атрибут или "YOURCODE" — статистика не грузится. */
  const analytics = root.dataset.analytics;
  if (analytics && analytics !== "YOURCODE") {
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://gc.zgo.at/count.js";
    s.dataset.goatcounter = "https://" + analytics + ".goatcounter.com/count";
    document.head.appendChild(s);
  }
})();
