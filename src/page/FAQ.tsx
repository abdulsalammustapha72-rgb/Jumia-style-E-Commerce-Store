import { useState } from "react"
import { Link } from 'react-router-dom'
import { SEO } from '../component/SEO'
import './style.css'

type FaqItem = {
    question: string
    answer: string
}

type FaqGroup = {
    title: string,
    items: FaqItem[]
}

const faqs: FaqGroup[] = [
    {
        title: 'Orders',
        items: [
            {
                question: 'How do i place an order?',
                answer: 'Open a product, click Add to cart, then go to your cart and click checkout. Enter your delivery address, place the order, and pay'
            },
            {
                question: 'Can i cancel my order?',
                answer: 'Yes. Open my orders, select the order and click the cancel order. You can cancel while the order is still peding or being processed. Once it has been shipped it can no longer be cancelled.'
            }, 
            {
                question: 'Can i change my delivery address after ordering?',
                answer: 'Yes. While the order is still pending or being processed. Open the order from My Orders and click Change address.'
            },
            {
                question: 'Hhow can i track my order?',
                answer: 'Go to My Orders and open the order. The status shows whether it is pending, processing, shipped or delivered.'
            }
        ]
    },
    {
        title: 'Payment',
        items: [
            {
                question: 'How do i pay?',
                answer: 'After placing your order you are taken to Paystack, where you can pay with your card or bank transfer.'
            },
            {
                question: 'Is my payment safe?',
                answer: 'Yes. Payments  are handled by Paystack, We never see or store your card details.'
            },
            {
                question: 'I placed an order but did not pay, what now?',
                answer: 'Open My Orders, select the order and complete the payment from there. Unpaid orders are not processed.'
            },
            {
                question: 'My Payment failed but the money was deducted.',
                answer: 'This is usually reversed automatically to your bank. if it is not reversed with 24 hours, contact us with your order number and we will help.'
            }
        ]
    },
    {
        title: 'Delivery',
        items: [
            {
                question: 'How long does a delivery take?',
                answer: 'Delivery usually takes 3 - 5 working days, depending on your location. We will update the order status as it moves.'
            },
            {
                question: 'How much is delivery',
                answer: 'Delivery is free.'
            },
            {
                question: 'Do you deliver outside Nigeria',
                answer: 'Yes. We deliver around the globe.'
            }
        ]
    },
    {
        title: 'Account',
        items: [
            {
                question: 'How do i change my password?',
                answer: 'Go to your profile, find Change password, enter your current password and your new one, then click Update password.'
            },
            {
                question: 'What is the wishlist?',
                answer: 'The heart icons on a product saves it to your wishlist so you can find it later and add it to your cart when your ready.'
            }
        ]
    },
    {
        title: 'Returns',
        items: [
            {
                question: 'What is your return policy?',
                answer: 'Products bought have 5 days to be able to return, and conditions set is that they should be no physical damage cause to the product.'
            }
        ]
    }
]

export const FAQ = () => {
    const [open, setOpen] = useState<string | null>(null)
    const toggle = (key: string): void => {
        setOpen(prev => prev === key ? null : key)
    }

    return (
        <main className="faq">
            <SEO title='Frequently Asked Questions' description='Quick answers to the question we hear most.' />
            <h1>Frequently Asked Questions</h1>
            <p className="faq_intro">
                Quick answers to the question we hear most.
            </p>
            {faqs.map((group) => (
                <section className="faq_group" key={group.title}>
                    <h2>{group.title}</h2>
                    {group.items.map((item) => {
                        const key = `${group.title}-${item.question}`
                        const isOpen = open === key

                        return (
                            <article className={`faq_item ${isOpen ? 'open' : ''}`} key={key}>
                                <button
                                    type="button"
                                    className="faq_question"
                                    onClick={() => toggle(key)}
                                    aria-expanded={isOpen}
                                >
                                    <span>{item.question}</span>
                                    <span className="faq_icon">{isOpen ? '-' : '+'}</span>
                                </button>
                                {isOpen && <p className="faq_answer">{item.answer}</p>}
                            </article>
                        )
                    })}
                </section>
            ))}
            <article className="faq_contact">
                <p>Did not find your answer?</p>
                <Link to='/contact'>Contact Us</Link>
            </article>
        </main>
    )
}