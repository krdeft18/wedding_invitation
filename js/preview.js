export function preview({c,t,h}){
  if(!c.sections.rsvpPreview)return '';
  return `<section class="band" id="reply"><p class="kicker">RSVP · ${t('Bản xem thử','Preview')}</p>
    <h2 class="heading">${t('Bạn sẽ đến chứ?','Will you join us?')}</h2>
    <p>${t('Bản thử này không gửi hoặc lưu thông tin.','Preview only. Nothing is sent or saved.')}</p>
    <form id="rsvpForm" class="preview">
      <label>${t('Họ tên','Name')}<input class="input" required autocomplete="name"></label>
      <div><label><input type="radio" required name="join" value="yes"> ${t('Có','Yes')}</label>
      <label><input type="radio" name="join" value="no"> ${t('Không','No')}</label></div>
      <fieldset disabled hidden><legend>${t('Chọn sự kiện','Choose events')}</legend>
      ${c.events.map(e=>`<label><input type="checkbox" name="event"> ${h(t(e.title))}</label>`).join('')}
      <label>${t('Số khách','Party size')} <input type="number" min="1" max="12" value="1" required></label>
      <label><input type="checkbox"> ${t('Có trẻ em','Includes children')}</label></fieldset>
      <label>${t('Lời chúc','Message')}<textarea class="input"></textarea></label>
      <button class="btn">${t('Xem thử','Preview reply')}</button><output></output>
    </form></section>`;
}
export function bindPreview({t}){
  const form=document.querySelector('#rsvpForm');
  if(!form)return;
  const choices=form.querySelector('fieldset'),out=form.querySelector('output');
  form.oninput=()=>{out.textContent='';choices.disabled=choices.hidden=form.elements.join.value!=='yes'};
  form.onsubmit=e=>{
    e.preventDefault();
    out.textContent=!choices.disabled&&!choices.querySelector('[name=event]:checked')?
      t('Chọn ít nhất một sự kiện','Choose at least one event'):
      t('✓ Đã kiểm tra. Chưa gửi phản hồi.','✓ Preview checked. No reply sent.');
  };
}
