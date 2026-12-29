import ContactForm from '../components/ContactForm.jsx';

export default function ContactsPage() {
  return (
    <>
      <section className="page-head">
        <h1>Контакты</h1>
        <p className="page-sub">Предложите тему, сообщите об ошибке или предложите сотрудничество.</p>
      </section>

      <div className="contacts-grid">
        <div className="contacts-info">
          <h2>Редакция TechPulse</h2>
          <ul>
            <li><a href="mailto:hello@techpulse.example">hello@techpulse.example</a></li>
            <li><a href="tel:+74950000000">+7 (495) 000-00-00</a></li>
          </ul>
          <p className="note">Отправляя форму, вы соглашаетесь на обработку персональных данных (152-ФЗ).</p>
        </div>
        <ContactForm />
      </div>
    </>
  );
}
