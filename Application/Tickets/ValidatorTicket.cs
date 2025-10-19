using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Domain;
using FluentValidation;

namespace Application.Tickets
{
    public class ValidatorTicket : AbstractValidator<Ticket>
    {
        public ValidatorTicket()
        {
            RuleFor(x=>x.Subject).NotEmpty();
            RuleFor(x=>x.Description).NotEmpty();
        }
    }
}