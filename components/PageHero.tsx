import SiteHeader from './SiteHeader';
import BookingBar from './BookingBar';

export default function PageHero({title,subtitle,image,position='center', mobilePosition=position}:{title:string,subtitle?:string,image:string,position?:string,mobilePosition?:string}){
  return <><SiteHeader overlay/><section className="page-hero" style={{'--page-photo':`url('${image}')`,'--page-position':position,'--page-position-mobile':mobilePosition} as React.CSSProperties}>
    <div className="page-hero-copy"><h1>{title}</h1>{subtitle&&<p>{subtitle}</p>}</div>
    <div className="page-hero-booking"><BookingBar/></div>
  </section></>;
}
