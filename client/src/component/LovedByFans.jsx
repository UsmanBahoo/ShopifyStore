import { Star } from "lucide-react";

const REVIEWS = [
  {
    id: 1,
    title: "It's literal magic!",
    body: "I didn't know that it could help with my itchy scalp as well I had only used it to get that glass shine. I started with their mask its literal MAGIC and then at the super market the girl gave me a shampoo sample and I've been using their shampoo and mask for a month now!!!",
    name: "Kainatfarwa007",
  },
  {
    id: 2,
    title: "I'm thoroughly impressed!",
    body: "i was thinking this shampoo will make my oily scalp more greasy because of the argon oil but i am surprised by how wonderfully it has suited me. My scalp feels so fresh and clean. i'm thoroughly impressed. Here's hoping it will fully treat the hairfall problem too!",
    name: "Hira Naeem",
  },
  {
    id: 3,
    title: "Unexpected emotional benefits",
    body: "I am not only thrilled with the visible improvements in the health and appearance of my hair but also genuinely touched by the unexpected emotional benefits. I find myself stepping out with a renewed sense of self-assurance and joy.",
    name: "Maha Masood",
  },
  {
    id: 4,
    title: "Love the fragrance",
    body: "Love love love this serum.. it's doing wonders to my rough dry hair. Best part: love the fragrance! I'm definitely buying this again inshallah very soon.",
    name: "Aleena Mustafa",
  },
];

function Stars() {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className="h-3.5 w-3.5 fill-neutral-900 text-neutral-900"
        />
      ))}
    </div>
  );
}

function ReviewCard({ review }) {
  return (
    <div className="flex h-full flex-col gap-3 bg-orange-50 p-5">
      <Stars />
      <h3 className="text-[15px] font-semibold text-neutral-900">
        {review.title}
      </h3>
      <p className="text-[13px] leading-relaxed text-neutral-700">
        {review.body}
      </p>
      <span className="mt-auto text-[11px] text-neutral-500">
        {review.name}
      </span>
    </div>
  );
}

export default function LovedByFans() {
  return (
    <section className="w-full bg-white py-10">
      <div className="mx-auto max-w-[1800px] px-4 sm:px-8">
        <h4
          className="text-sm font-medium uppercase tracking-wider text-gray-900"
          data-aos="fade-up"
          data-aos-anchor="#TestimonialsWithImages--template--24303326789945__section_testimonials_with_images_w947xk"
          data-aos-delay="150"
        >
          Hear the good news
        </h4>
        <h2 className="mb-6 text-3xl font-bold text-neutral-900 sm:text-4xl">
          Loved by over 10,000+ fans
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {REVIEWS.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      </div>
    </section>
  );
}
