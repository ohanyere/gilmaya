'use client';
import {useState} from 'react';
export default function InquiryForm({purpose='message'}:{purpose?:string}){
 const [submitted,setSubmitted]=useState(false);
 return <form className="inquiry-form" onSubmit={event=>{event.preventDefault();setSubmitted(true)}}>
  <label><span>Name and surname *</span><input required name="name" autoComplete="name"/></label>
  <label><span>Email *</span><input required type="email" name="email" autoComplete="email"/></label>
  <label><span>Phone</span><input type="tel" name="phone" autoComplete="tel"/></label>
  <label><span>Message *</span><textarea required name="message" rows={5}/></label>
  <div className="inquiry-form-bottom"><span>* Required fields</span><button className="button button-secondary" type="submit">Send Message</button></div>
  {submitted&&<p className="form-feedback" role="status">Your {purpose} has been prepared for this demo. No message was sent.</p>}
 </form>;
}
